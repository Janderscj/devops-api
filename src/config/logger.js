import winston from 'winston';

const isProduction = process.env.NODE_ENV === 'production';

// In containers, logs go to stdout and Docker collects them (docker logs).
// Log files are only written in local development.
const transports = [
  new winston.transports.Console({
    format: isProduction
      ? winston.format.json()
      : winston.format.combine(winston.format.colorize(), winston.format.simple()),
  }),
];

if (!isProduction) {
  transports.push(
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  );
}

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'devops-api' },
  transports,
});

export default logger;
