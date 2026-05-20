import winston from 'winston';

const { combine, timestamp, errors, json, colorize, simple } = winston.format;

const developmentFormat = combine(colorize(), timestamp(), simple());

const productionFormat = combine(timestamp(), errors({ stack: true }), json());

export const logger = winston.createLogger({
  level: process.env['NODE_ENV'] === 'production' ? 'warn' : 'debug',
  format:
    process.env['NODE_ENV'] === 'production' ? productionFormat : developmentFormat,
  transports: [
    new winston.transports.Console(),
    ...(process.env['NODE_ENV'] === 'production'
      ? [
          new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
          new winston.transports.File({ filename: 'logs/combined.log' }),
        ]
      : []),
  ],
});
