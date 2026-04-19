import { app } from "./app.js";
import "dotenv/config";
const port = process.env.PORT ? +process.env.PORT : 3000;
async function start() {
    app.listen(port, () => {
        console.log(`Server is up on : http://localhost:${port}`);
    });
}
start().catch((err) => {
    console.log("Server error:", err.message);
    process.exit(1);
});
//# sourceMappingURL=server.js.map