import "./src/configs/env.js";
import app from "./src/app.js";
import transporter from "./src/configs/mailer.js";

const PORT = Number.parseInt(process.env.PORT ?? "5000", 10);

const startServer = () => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  transporter
    .verify()
    .then(() => {
      console.log("SMTP transport verified.");
    })
    .catch((error) => {
      console.error("SMTP verification failed:", error.message);
    });
};

startServer();
