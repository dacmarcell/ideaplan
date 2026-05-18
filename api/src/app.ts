import { Webservice } from "./webservice/webservice";
import { OpenAIController } from "./webservice/controllers/post/openAIController";

main();
async function main() {
  const webservice = new Webservice();
  const controller = new OpenAIController();

  const instance = webservice.getInstance();

  instance.get("/health", (_, res) => {
    res.json("ok");
  });

  instance.post("/", async (req, res) => {
    await controller.send(req, res);
  });
}
