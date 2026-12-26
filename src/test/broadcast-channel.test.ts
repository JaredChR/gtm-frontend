import { BroadcastChannel as NodeChannel } from "node:worker_threads";

it("solo comunica las pestañas de la misma prueba", async () => {
  const external = new NodeChannel("test-session");
  const sender = new BroadcastChannel("test-session");
  const receiver = new BroadcastChannel("test-session");
  try {
    const firstMessage = new Promise<unknown>((resolve) => {
      receiver.onmessage = (event) => resolve(event.data);
    });
    external.postMessage("otra prueba");
    sender.postMessage("misma prueba");
    await expect(firstMessage).resolves.toBe("misma prueba");
  } finally {
    external.close();
    sender.close();
    receiver.close();
  }
});
