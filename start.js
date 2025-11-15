import {
  logSection,
  logSuccess,
  logWarning,
  logError,
  logInfo,
  logSeparator,
} from "./utils/terminal-logger.js";
import { spawn } from "child_process";

logSection("Iniciando servidor Next.js");
logInfo("Ejecutando: next dev -p 9002");
logSeparator();

const nextDev = spawn("npx", ["next", "dev", "-p", "9002"], {
  shell: true,
});

function formatNextLine(line) {
  if (/^\s*✓/.test(line)) return logSuccess(line.replace(/^\s*✓\s*/, "✓ "));
  if (/^\s*⚠/.test(line) || /warn|warning/i.test(line)) return logWarning(line);
  if (/^\s*✗/.test(line) || /error/i.test(line)) return logError(line);
  if (/^\s*ℹ|info/i.test(line)) return logInfo(line);
  if (/^\s*▲/.test(line))
    return logSection(line.replace(/^\s*▲\s*/, "Next.js "));
  if (/^\s*-\s/.test(line)) return logInfo(line);
  // Mejorar formato de peticiones HTTP
  const httpMatch = line.match(
    /^(\s*)(GET|POST|PUT|DELETE)\s+([^\s]+)\s+(\d{3}) in (.+)$/i
  );
  if (httpMatch) {
    const [, , method, path, status, time] = httpMatch;
    // Colores para status
    let statusColor = logInfo;
    if (/^2/.test(status)) statusColor = logSuccess;
    else if (/^3/.test(status)) statusColor = logWarning;
    else if (/^4|5/.test(status)) statusColor = logError;
    // Formato con separadores
    const formatted = `ℹ  ${method} ─────── ${path} ─────────────${
      statusColor === logSuccess
        ? "\x1b[32m"
        : statusColor === logWarning
        ? "\x1b[33m"
        : statusColor === logError
        ? "\x1b[31m"
        : ""
    }${status}\x1b[0m in ${time}`;
    return logInfo(formatted);
  }
  if (/^\s*GET|POST|PUT|DELETE/.test(line)) return logInfo(line);
  if (/^\s*────────────────/.test(line)) return logSeparator();
  // Separador visual para compilaciones
  if (/^\s*○|Compiled|Compiling/.test(line)) return logSection(line);
  // Por defecto, imprime normal
  console.log(line);
}

nextDev.stdout.setEncoding("utf8");
nextDev.stdout.on("data", (data) => {
  data.split(/\r?\n/).forEach((line) => {
    if (line.trim() !== "") formatNextLine(line);
  });
});

nextDev.stderr.setEncoding("utf8");
nextDev.stderr.on("data", (data) => {
  data.split(/\r?\n/).forEach((line) => {
    if (line.trim() !== "") logError(line);
  });
});

nextDev.on("close", (code) => {
  if (code === 0) {
    logSuccess("Next.js finalizó correctamente.");
  } else {
    logError(`Next.js terminó con código de error: ${code}`);
  }
  logSeparator();
});
