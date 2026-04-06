// MONITOR: Subscriber que escuta os 3 sensores
// Gera relatório comparativo de mensagens enviadas vs recebidas
// Usa clean:false para sobreviver a desconexões (teste de estresse)

import mqtt from "mqtt";

const client = mqtt.connect("mqtt://localhost:1883", {
  clientId: "monitor-estufa",
  clean: false, // mantém sessão para QoS 1 e 2 durante desconexão
});

// Contadores por sensor
const stats = {
  "estufa/temp/ambiente": {
    nome: "Temp Ambiente",
    qos: 0,
    recebidas: 0,
    duplicadas: 0,
    ultimas: new Set(),
  },
  "estufa/agua/nivel": {
    nome: "Nível Água",
    qos: 1,
    recebidas: 0,
    duplicadas: 0,
    ultimas: new Set(),
  },
  "estufa/alerta/incendio": {
    nome: "Incêndio",
    qos: 2,
    recebidas: 0,
    duplicadas: 0,
    ultimas: new Set(),
  },
};

client.on("connect", (connack) => {
  console.log(`\n🖥️  Monitor conectado! Sessão recuperada: ${connack.sessionPresent}`);

  // Inscreve com o QoS correto para cada tópico
  client.subscribe("estufa/temp/ambiente", { qos: 0 });
  client.subscribe("estufa/agua/nivel", { qos: 1 });
  client.subscribe("estufa/alerta/incendio", { qos: 2 });

  console.log("📡 Monitorando 3 sensores...\n");
});

client.on("message", (topic, message) => {
  const stat = stats[topic];
  if (!stat) return;

  const payload = message.toString();
  const dados = JSON.parse(payload);
  const chave = dados.timestamp; // timestamp único por mensagem

  if (stat.ultimas.has(chave)) {
    stat.duplicadas++;
    console.log(`⚠️  [DUPLICADA] ${stat.nome} — ${chave}`);
  } else {
    stat.ultimas.add(chave);
    stat.recebidas++;

    if (topic === "estufa/temp/ambiente") {
      console.log(`🌡️  [QoS 0] Temp: ${dados.valor}°C`);
    } else if (topic === "estufa/agua/nivel") {
      console.log(`💧 [QoS 1] Água: ${dados.valor}%`);
    } else if (topic === "estufa/alerta/incendio") {
      console.log(`🚨 [QoS 2] INCÊNDIO DETECTADO! Fumaça: ${dados.nivel_fumaca}% — Acionando extinção!`);
    }
  }
});

client.on("error", (err) => console.error("Erro monitor:", err));

// Relatório a cada 60 segundos
setInterval(() => {
  console.log("\n" + "=".repeat(65));
  console.log("📊 RELATÓRIO DO SISTEMA DE MONITORAMENTO");
  console.log("=".repeat(65));
  console.log(
    `${"Sensor".padEnd(18)} ${"QoS".padEnd(5)} ${"Recebidas".padEnd(11)} ${"Duplicadas".padEnd(12)}`
  );
  console.log("-".repeat(65));

  for (const [, s] of Object.entries(stats)) {
    console.log(
      `${s.nome.padEnd(18)} ${String(s.qos).padEnd(5)} ${String(s.recebidas).padEnd(11)} ${String(s.duplicadas).padEnd(12)}`
    );
  }

  console.log("=".repeat(65) + "\n");
}, 60000);