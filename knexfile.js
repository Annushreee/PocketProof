// is used to configure the database connection settings for different environments (development, production, etc.). In this case, it is set up for a MySQL database using the mysql2 client. The connection details such as host, port, user, password, and database name are retrieved from environment variables defined in the .env file. The migrations directory and table name for tracking migrations are also specified.
require("dotenv").config();

module.exports = {
    development: {
        client: "mysql2",

        connection: {
            host: process.env.DB_HOST,
            port: Number(process.env.DB_PORT) || 3306,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        },

        migrations: {
            directory: "./migrations",
            tableName: "knex_migrations"
        },

        pool: {
            min: 0,
            max: 10
        }
    }
};
