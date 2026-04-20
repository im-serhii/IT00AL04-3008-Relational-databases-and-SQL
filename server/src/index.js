require("dotenv").config();
const app = require("./app");
const pool = require("./db/pool");

const port = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    const connection = await pool.getConnection();
    connection.release();

    app.listen(port, () => {
      console.log(`Server listening on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Failed to connect to the database:", error.message);
    process.exit(1);
  }
}

startServer();

