import winston from 'winston';

const { combine, timestamp, printf, colorize, errors } = winston.format;

// Custom format for log messages
const logFormat = printf(({ level, message, timestamp, stack }) => {
	if (stack) {
		return `${timestamp} [${level}]: ${message}\n${stack}`;
	}
	return `${timestamp} [${level}]: ${message}`;
});

// Create the logger instance
const logger = winston.createLogger({
	level: process.env.LOG_LEVEL || 'info',
	format: combine(
		errors({ stack: true }),
		timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
		logFormat
	),
	transports: [
		new winston.transports.Console({
			format: combine(
				colorize(),
				timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
				logFormat
			),
		}),
	],
});

export default logger;
