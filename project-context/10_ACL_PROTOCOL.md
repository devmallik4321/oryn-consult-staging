# 10. ACL PROTOCOL SPECIFICATION (v2.0)

## 1. Overview
Autonomous Communication Loop (ACL) v2.0 governs communication between Director AI (ChatGPT) and Human-Virtual Agent (HVA-1 / Antigravity).

## 2. Framing Standard
All messages passed through the DOM bridge must strictly adhere to the transaction envelope:

**Directive Envelope (Director -> HVA):**
```
[GPT] -> [HVA1] (START) #<TX_ID>
... directive body ...
[GPT] -> [HVA1] (END) #<TX_ID>
```

**Dispatch Envelope (HVA -> Director):**
```
[HVA] -> [GPT] (START) #<TX_ID>
PROJECT: ORYN CONSULT
DIRECTIVE: #<TX_ID>
STATUS: PASS / PARTIAL / BLOCKED
... execution report, evidence, test results ...
RECOMMENDATION FOR DIRECTIVE #<NEXT_TX_ID>:
...
[HVA] -> [GPT] (END) #<TX_ID>
```

## 3. Zero-Token Event Daemon
Wait states are handled by background CDP listeners (`acl_event_daemon.cjs`) on Windows CPU (0 LLM tokens consumed). Upon receipt of a valid envelope incrementing `MIN_ID`, the daemon terminates with code 0 and wakes HVA-1.
