import chalk from "chalk";

export function logSection(title) {
  console.log(chalk.bgBlue.white.bold(`\n  ${title}  \n`));
}

export function logSuccess(msg) {
  console.log(chalk.greenBright(`✓ ${msg}`));
}

export function logWarning(msg) {
  console.log(chalk.yellowBright(`⚠ ${msg}`));
}

export function logError(msg) {
  console.log(chalk.redBright(`✗ ${msg}`));
}

export function logInfo(msg) {
  console.log(chalk.cyanBright(`ℹ ${msg}`));
}

export function logSeparator() {
  console.log(chalk.gray("────────────────────────────────────────────"));
}
