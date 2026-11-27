# ADR 001 — Fila para envio de e-mail

## Contexto

A API só respondia depois que o e-mail era enviado. Se o envio falhasse, o pedido também acabava falhando.

## Decisão

Decidimos usar uma lista do Redis para guardar os pedidos que ainda precisam de um e-mail. A API coloca cada pedido na lista com `LPUSH`, e o worker pega um pedido com `BRPOP`.

Escolhemos uma lista em vez de publish/subscribe porque, se o worker estiver parado, o pedido continua guardado no Redis. Com publish/subscribe, uma mensagem enviada enquanto não existe um worker ouvindo pode ser perdida.

## Consequências

A API pode responder depois de salvar o pedido e colocá-lo na fila, sem esperar pelo envio do e-mail. Se o worker estiver parado, os pedidos ficam guardados até ele voltar.

Também podemos executar mais de um worker para processar os pedidos. Cada pedido retirado da fila fica com um dos workers.