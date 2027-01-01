const express = require("express");
const cors = require("cors");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();
app.use(cors());
app.use(express.json());
// uploads are NOT public: files are sent only through protected routes

const routes = {
  auth: "auth", users: "user", enquiries: "enquiry", projects: "project", designs: "design",
  "change-requests": "changeRequest", quotations: "quotation", materials: "material",
  "project-materials": "projectMaterial", expenses: "expense", invoices: "invoice",
  progress: "progress", handovers: "handover", dashboard: "dashboard",
};
for (const [path, file] of Object.entries(routes)) app.use(`/api/${path}`, require(`./routes/${file}Routes`));

app.use(notFound);
app.use(errorHandler);
module.exports = app;
