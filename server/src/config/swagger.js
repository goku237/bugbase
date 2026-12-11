import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Bug Tracker API",
      version: "1.0.0",
      description: "Backend API documentation"
    },
    servers: [{ url: "http://localhost:5000" }]
  },
  apis: ["./src/routes/*.js"]
};

export const swaggerSpec = swaggerJsdoc(options);
