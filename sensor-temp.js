// SENSOR 1: Temperatura Ambiente
// QoS 0 — Fire and forget
// Justificativa: publica a cada 5s, perda de algumas leituras é aceitável,
// sem overhead de confirmação = tempo real puro.

import mqtt from "mqtt";

const client = mqtt.connect("mqtt://localhost:1883");

let enviadas = 0;

client.on("connect", () => {
  console.log("🌡️  Sensor Temperatura conectado (QoS 0)");

  setInterval(() => {
    const temp = (20 + Math.random() * 15).toFixed(1);
    const payload = JSON.stringify({
      sensor: "temperatura",
      valor: parseFloat(temp),
      unidade: "°C",
      timestamp: new Date().toISOString(),
    });

    client.publish("estufa/temp/ambiente", payload, { qos: 0 });
    enviadas++;
    console.log(`🌡️  [QoS 0] Enviada #${enviadas}: ${temp}°C`);
  }, 5000);
});

client.on("error", (err) => console.error("Erro sensor temp:", err));