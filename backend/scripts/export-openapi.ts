import jsdoc from "swagger-jsdoc";

const opts = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "CrowdSurf",
            version: "1.0.0",
            description: "ExpressJS backend for CrowdSurf",
        },
    },
    apis: ["./src/routes/**/*.ts"],
};

const spec = jsdoc(opts);

export default spec;
