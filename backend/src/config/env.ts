import dotenv from 'dotenv';
import Joi from 'joi';

// Load variables from the .env file into process.env (quiet = no console banner)
dotenv.config({ quiet: true });

type NodeEnv = 'development' | 'production' | 'test';

interface EnvConfig {
  nodeEnv: NodeEnv;
  port: number;
  mongodbUri: string;
  corsOrigins: string[];
}

const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().port().default(4000),
  MONGODB_URI: Joi.string()
    .pattern(/^mongodb(\+srv)?:\/\//)
    .required()
    .messages({
      'any.required': 'MONGODB_URI is required. Add it to your .env file.',
      'string.pattern.base': 'MONGODB_URI must start with mongodb:// or mongodb+srv://',
    }),
  CLIENT_URL: Joi.string().default('http://localhost:5173'),
}).unknown(true);

const { error, value } = envSchema.validate(process.env, { abortEarly: false });

if (error) {
  throw new Error(`Invalid environment configuration: ${error.message}`);
}

export const env: EnvConfig = {
  nodeEnv: value.NODE_ENV,
  port: value.PORT,
  mongodbUri: value.MONGODB_URI,
  // CLIENT_URL can hold one URL or several separated by commas
  corsOrigins: String(value.CLIENT_URL)
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0),
};
