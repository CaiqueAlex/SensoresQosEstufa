// SENSOR 2: Nível do Reservatório de Água
// QoS 1 — At least once delivery
// Justificativa: sistema de irrigação depende desses dados, não pode perder
// nenhuma leitura. Duplicação é aceitável (irrigação recebe dado duas vezes = ok).
// Com clean:false, broker guarda mensagens durante desconexões.

import mqtt from "mqtt";

const client = mqtt.connect("mqtt://localhost:1883", {
  clientId: "sensor-agua-pub",
  clean: false,
});

let enviadas = 0;

client.on("connect", () => {
  console.log("💧 Sensor Água conectado (QoS 1)");

  setInterval(() => {
    const nivel = (30 + Math.random() * 70).toFixed(1);
    const payload = JSON.stringify({
      sensor: "nivel_agua",
      valor: parseFloat(nivel),
      unidade: "%",
      timestamp: new Date().toISOString(),
    });

    client.publish("estufa/agua/nivel", payload, { qos: 1 }, () => {
      enviadas++;
      console.log(`💧 [QoS 1] Enviada #${enviadas}: ${nivel}% nível`);
    });
  }, 30000);
});

client.on("error", (err) => console.error("Erro sensor água:", err));