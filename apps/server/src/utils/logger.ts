import winston from 'winston';

const { combine, timestamp, printf, colorize, errors } = winston.format;

// Custom format for log messages
const logFormat = printf(({ level, message, timestamp, stack, ...metadata }) => {
	// Filter out internal winston properties
	const { level: _, message: __, timestamp: ___, ...additionalData } = metadata;
	const hasMetadata = Object.keys(additionalData).length > 0;

	let logMessage = `${timestamp} [${level}]: ${message}`;

	if (hasMetadata) {
		logMessage += ` ${JSON.stringify(additionalData, null, 2)}`;
	}

	if (stack) {
		logMessage += `\n${stack}`;
	}

	return logMessage;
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
