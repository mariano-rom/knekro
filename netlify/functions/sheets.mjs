
import { google } from 'googleapis';

const MONTHS = [
  'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
  'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'
];

const MONTH_DAYS = [
  31, 28, 31, 30, 31, 30,
  31, 31, 30, 31, 30, 31
];

const STATUS_ORDER = [
  'COMPLETADO',
  'VUELA ALTO',
  '#AD',
  'RUN COMPLETA',
  'RUN A MEDIAS',
  'EVENTO',
  'DEMO',
  'EARLY ACCESS',
  'BETA',
  'OJEADITA'
];

const STATUS_LABELS = {
  'RUN COMPLETA': 'ROGUELIKE RUN COMPLETA',
  'RUN A MEDIAS': 'ROGUELIKE RUN A MEDIAS'
};

function toNumber(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const parsed = Number(String(value).replace(',', '.'));

  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeStatus(value) {
  return String(value ?? '').trim().toUpperCase();
}

function parseCalendar(rows, daysInMonth) {
  const hoursByDay = new Map();

  // Días: B, D, F, H, J, L, N.
  // Horas: la celda inmediatamente a la derecha.
  const dayColumns = [1, 3, 5, 7, 9, 11, 13];

  rows.forEach((row) => {
    dayColumns.forEach((column) => {
      const day = toNumber(row[column]);

      if (!day || day < 1 || day > daysInMonth) {
        return;
      }

      const hours = toNumber(row[column + 1]);

      if (hours !== null) {
        hoursByDay.set(day, hours);
      }
    });
  });

  return Array.from({ length: daysInMonth }, (_, index) => ({
    day: index + 1,
    hours: hoursByDay.has(index + 1)
      ? hoursByDay.get(index + 1)
      : null
  }));
}

export default async () => {
  try {
    const spreadsheetId =
      process.env.GOOGLE_SHEETS_SPREADSHEET_ID;

    const clientEmail =
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;

    const privateKey = process.env.GOOGLE_PRIVATE_KEY
      ?.replace(/\\n/g, '\n')
      .replace(/^"|"$/g, '');

    if (!spreadsheetId || !clientEmail || !privateKey) {
      return new Response(JSON.stringify({
        ok: false,
        error: 'Faltan variables de entorno de Google Sheets.'
      }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json; charset=utf-8'
        }
      });
    }

    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: clientEmail,
        private_key: privateKey
      },
      scopes: [
        'https://www.googleapis.com/auth/spreadsheets.readonly'
      ]
    });

    const sheets = google.sheets({
      version: 'v4',
      auth
    });

    // Primero el resumen anual y después cada mes y su calendario.
    const ranges = ["'RESUMEN ANUAL'!A1:B30"];

    MONTHS.forEach((month) => {
      ranges.push(`'${month}'!A2:E`);
      ranges.push(`'CALENDARIO ${month}'!A1:R20`);
    });

    const response = await sheets.spreadsheets.values.batchGet({
      spreadsheetId,
      ranges,
      valueRenderOption: 'UNFORMATTED_VALUE'
    });

    const valueRanges = response.data.valueRanges ?? [];
    const annualRows = valueRanges[0]?.values ?? [];

    const games = [];
    const calendars = {};
    const statusCounts = {};

    // Leer los juegos y calendarios de los doce meses.
    MONTHS.forEach((month, monthIndex) => {
      const monthRows =
        valueRanges[1 + monthIndex * 2]?.values ?? [];

      const calendarRows =
        valueRanges[2 + monthIndex * 2]?.values ?? [];

      monthRows.forEach((row, rowIndex) => {
        // A = número, C = nombre, E = estado.
        // B (portada) y D (notas) se ignoran.
        const number = toNumber(row[0]);
        const name = String(row[2] ?? '').trim();
        const status = normalizeStatus(row[4]);

        if (!name) {
          return;
        }

        games.push({
          month,
          row: rowIndex + 2,
          number,
          name,
          status
        });

        if (status) {
          statusCounts[status] =
            (statusCounts[status] ?? 0) + 1;
        }
      });

      calendars[month] = parseCalendar(
        calendarRows,
        MONTH_DAYS[monthIndex]
      );
    });

    // Juegos numerados: cuentan para el total de juegos únicos.
    const numberedGames = games.filter(
      (game) => game.number !== null
    );

    const uniqueNames = new Set(
      games.map((game) =>
        game.name.trim().toLocaleLowerCase()
      )
    );

    // Recuperar TOTAL de la hoja anual.
    const annualTotalRow = annualRows.find(
      (row) => normalizeStatus(row[0]) === 'TOTAL'
    );

    const annualTotal =
      toNumber(annualTotalRow?.[1]) ??
      numberedGames.length;

    // RESUMEN ANUAL CORREGIDO:
    // TOTAL + las diez categorías, calculadas desde los registros
    // mensuales para no depender de posiciones fijas en la hoja.
    const annualSummary = [
      {
        label: 'TOTAL',
        value: annualTotal
      },
      ...STATUS_ORDER.map((status) => ({
        label: STATUS_LABELS[status] ?? status,
        value: statusCounts[status] ?? 0
      }))
    ];

    // Comprobaciones de los calendarios.
    const allCalendarDays = Object.values(calendars).flat();

    const calendarDaysWithHours = allCalendarDays.filter(
      (day) => day.hours !== null
    ).length;

    const totalCalendarHours = allCalendarDays.reduce(
      (total, day) => total + (day.hours ?? 0),
      0
    );

    return new Response(JSON.stringify({
      ok: true,
      spreadsheet: 'knekro 2026',
      annualSummary,
      games,
      calendars,
      checks: {
        monthlyRecords: games.length,
        numberedRecords: numberedGames.length,
        recordsWithoutNumber:
          games.length - numberedGames.length,
        uniqueNames: uniqueNames.size,
        statusCounts,
        calendarDaysWithHours,
        totalCalendarHours
      }
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8'
      }
    });

  } catch (error) {
    console.error('Error leyendo Google Sheets:', error);

    return new Response(JSON.stringify({
      ok: false,
      error: 'No se pudieron leer los datos de Google Sheets.',
      details: error.message
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json; charset=utf-8'
      }
    });
  }
};
