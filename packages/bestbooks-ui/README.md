# bestbooks-ui
Graphical User Interface for the BestBooks Accounting Application Framework  
Version: **1.0.0‑alpha**

BestBooks‑UI is the cross‑platform desktop client for the **BestBooks Accounting Application Framework**, designed to operate as a thin, secure, modular interface that communicates exclusively with the **BestBooks‑API** over JSON‑RPC 2.0.

This UI contains the full navigation surface of the BestBooks system, with many modules present but not yet fully enabled. This alpha release focuses on validating the architecture, packaging, and API integration.

---

## 🚀 Features (Alpha)

![screenshot](images/screenshot-v1.0.0.png)

### ✔ Implemented
- Electron‑based desktop application  
- JSON‑RPC 2.0 client for communicating with BestBooks‑API  
- Company metadata display  
- Navigation for all major accounting modules  
- Cross‑platform builds (Windows x64 + arm64)  
- Portable build option  
- Versioned footer and application metadata  

### ⚠ Partially Implemented
These modules appear in the UI but are not fully wired to API endpoints yet:

- Sales  
- Purchases  
- Inventory  
- Accounting  
- Banking  
- Payroll  
- Shareholder’s  
- Reports  
- Import & Export  
- Settings  

This is expected for an **alpha** release. The UI surface is complete, but many features are still being connected to the API.

---

## 🧩 Architecture Overview

BestBooks‑UI is intentionally thin. It does **not** access the filesystem or accounting data directly.  
Instead, it communicates with the standalone **BestBooks‑API** server:

```
+------------------+        JSON‑RPC 2.0        +----------------------+
|   BestBooks‑UI   |  <---------------------->  |   BestBooks‑API      |
| (Electron App)   |                            | (Standalone Server)  |
+------------------+                            +----------------------+
```

This separation provides:

- Security  
- Auditability  
- Deterministic behavior  
- Replaceable UI  
- Headless API deployments  

---

## 📦 Installation

### Windows (Recommended)
Download the installer for your architecture:

- `BestBooks-UI-1.0.0-alpha-x64-Setup.exe`
- `BestBooks-UI-1.0.0-alpha-arm64-Setup.exe`

Or use the portable version:

- `BestBooks-UI-1.0.0-alpha-x64-Portable.exe`
- `BestBooks-UI-1.0.0-alpha-arm64-Portable.exe`

### Requirements
- BestBooks‑API running locally or remotely  
- Node.js **not required** (UI is fully packaged)

---

## 🔌 Connecting to BestBooks‑API

The UI expects a running API server.  
Default configuration:

```
Host: 127.0.0.1
Port: 5000
Protocol: JSON‑RPC 2.0
```

You can run the API server separately:

```
bestbooks-api.exe --server true
```

Future versions will include UI‑based configuration for API endpoints.

---

## 🛠 Development

Clone the monorepo:

```bash
git clone https://github.com/pingleware/bestbooks
cd bestbooks/packages/bestbooks-ui
```

Install dependencies:

```bash
npm install
```

Run in development mode:

```bash
npm start
```

Build for Windows:

```bash
npm run dist:win:x64
npm run dist:win:arm64
```

---

## 📄 License

BestBooks™ UI  
Copyright © 2003‑2026  
PressPage Entertainment Inc DBA PINGLEWARE  
Licensed under **CC‑BY‑4.0**

---

## 🧭 Roadmap

- Wire remaining UI modules to API endpoints  
- Add Settings panel for API host/port  
- Add auto‑update channels  
- Add multi‑company support  
- Add offline mode (local API instance)  
- Beta release with full accounting workflow  

---

## 🆘 Support

For issues, feature requests, or bug reports:

- GitHub Issues: [https://github.com/pingleware/bestbooks](https://github.com/pingleware/bestbooks)  
- Support Portal: [https://pingleware.support](https://pingleware.support)  
- Email: maintainers@pingleware.work

---

## 📢 Status

This is an **alpha release**.  
Some features are present in the UI but not yet enabled.  
The goal of this release is to validate:

- Architecture  
- Packaging  
- API communication  
- Cross‑platform builds  

Production use is **not recommended** at this stage.
```

