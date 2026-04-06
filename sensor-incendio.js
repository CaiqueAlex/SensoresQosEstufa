// Detector de Incêndio
// QoS 2 — Exactly once delivery
// Justificativa: Critico, Dispara sistema de extinção automática
// Não pode perder
// Não pode duplicar
// Handshake completo: PUBLISH -> PUBREC -> PUBREL -> PUBCOMP

import mqtt from "mqtt";

const client = mqtt.connect("mqtt://localhost:1883", {
  clientId: "sensor-incendio-pub",
  clean: false,
});

let enviadas = 0;

client.on("connect", () => {
  console.log("🔥 Sensor Incêndio conectado (QoS 2)");
  console.log("🔥 Aguardando detecção de fumaça...");

  const simularDeteccao = () => {
    const intervalo = 20000 + Math.random() * 40000;

    setTimeout(() => {
      const payload = JSON.stringify({
        sensor: "incendio",
        alerta: true,
        nivel_fumaca: (50 + Math.random() * 50).toFixed(0),
        timestamp: new Date().toISOString(),
        acao: "ACIONAR_EXTINCAO",
      });

      client.publish("estufa/alerta/incendio", payload, { qos: 2 }, () => {
        enviadas++;
        console.log(`🚨 [QoS 2] ALERTA DE INCÊNDIO #${enviadas} enviado! Handshake completo.`);
      });

      simularDeteccao();
    }, intervalo);
  };

  simularDeteccao();
});

client.on("error", (err) => console.error("Erro sensor incêndio:", err));