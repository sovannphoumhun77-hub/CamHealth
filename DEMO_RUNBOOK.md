# CamHealth — CamDX Hackathon 2026 Presentation & Demo Runbook

> Rest well! Everything is tested, running cleanly, and synced across all 3 platforms. Follow this 1-page cheat sheet tomorrow before walking on stage.

---

## 1. Running Services (3 Apps + Central Hub)

| Component | Folder | URL | Notes |
|---|---|---|---|
| **Spring Boot Central Hub API** | `~/camhealth-api` | `http://localhost:8080/api` | Managed in IntelliJ IDEA (`CamHealthApiApplication`) |
| **Ministry of Health (MoH) Hub Portal** | `~/camhealth-portal` | `http://localhost:4200` | 6 tabs including **Security & Privacy** & **MoH 2025–2034 Analytics** |
| **Open Hospital Portal (Shared Desk)** | `~/spirit-hospital-portal` | `http://localhost:4300` | Switchable Hospitals (`FAC-0001`, `FAC-0008`, etc.) + Privacy Lock |
| **Citizen Mobile App (Expo React Native)** | `~/CamHealth` | Expo (`localhost:8081` or LAN) | Live `expo-camera` QR scanner + Bilingual EN / KH + Khmer Voice |

### Using a Physical Phone for Expo Go QR Scanning
- Your Mac's current Wi-Fi IP is **`192.168.0.106`** (re-check on venue Wi-Fi with `ipconfig getifaddr en0`).
- If running Expo on a physical phone so the phone calls your Mac's Spring Boot server:
  ```bash
  cd /Users/sovannphoum/CamHealth
  EXPO_PUBLIC_API_URL=http://<YOUR_WIFI_IP>:8080/api npx expo start
  ```

---

## 2. Overnight Upgrades Already Applied & Verified

1. **Ministry of Health Security Governance (`http://localhost:4200` → `Security & Privacy`)**
   - **5-Layer Zero-Trust Model:** Hospital Default Lock → Dual Unlock (USB Desk Fingerprint for seniors / Phone QR Proximity) → 15-min Auto-Expiring Token → National ID & `+855` SIM Binding → Dual Audit Visibility.
   - **Interactive Judge Demos:**
     - Click **`🛡 Simulate Breach Block`** to show the Ministry firewall blocking an unauthorized clinic lookup of blood type/medical pain records without patient consent.
     - Click **`🔒 Revoke All Sessions`** to demonstrate instant nationwide token revocation.
   - **Licensed Registry & Live Audit Trail:** Shows verified MoH facility/doctor licenses (`mohLicenses`) and every real-time CamDX lookup.

2. **MoH Strategic Plan 2025–2034 Analytics (`http://localhost:4200` → `MoH 2025–2034 Analytics`)**
   - Executive KPI cards from Cambodia Health Strategic Plan 4 (`ផ.យ.ស.៤`): `43.7%` (7.58M citizens) NSSF/IDPoor coverage aiming for `70%` (2030) and `80%+` (2035), `61%` (`$1.243B/yr`) out-of-pocket burden, and `2.44M` chronic Diabetes/Hypertension citizens.
   - Strategic progress bars (UHC, 3-Tier Referral adoption, Care Circle chronic follow-up, **Strategy 17.5 "Collect Once, Use Many Times"** DHIS2 sync).
   - Live `data.mef.gov.kh` public advisory (weather, PM2.5 AQI, NBC KHR/USD exchange rate) and per-facility reporting compliance table.

3. **Citizen Privacy Control (`CamHealth` Mobile App → `Settings` → `CamDX Access History`)**
   - Now wired live to `GET /api/audit-logs` (`fetchAuditLogs()`). Whenever a clinic unlocks or checks a patient record on `:4300`, the citizen sees it immediately on their phone.
   - Fallback citizen names in `records.tsx` and `schedule.tsx` are aligned with the real CamDX sandbox dataset (`MAO Socheata` `PERSON-0001`, `PICH Sreyneang` `PERSON-0116`, `MAO Raksmey` `PERSON-0038`).

---

## 3. 5-Minute Live Stage Demo Flow

1. **Problem & Opening (~45 sec)**
   - Tell the real story: taking an elderly mother/grandmother (`PICH Sreyneang`) to a hospital and waiting from morning to afternoon because records are still on paper, even though `43.7%` already hold NSSF/IDPoor.
2. **Mobile App Booking & Care Circle (~60 sec)**
   - Show **`MAO Socheata`** managing **`Mother (PICH Sreyneang)`** via **Care Circle**.
   - Book or open an appointment → show **`0 KHR • NSSF`** pass, **Live Queue Ticket**, and **Khmer Voice Alert** so seniors never miss their turn.
3. **Open Hospital Portal + Zero-Trust Privacy Lock (`:4300`) (~75 sec)**
   - Switch hospitals (`Tonle Basak Clinic` / `7 Makara referral hospital`) to show the hospital's own logo and branding automatically update.
   - Look up **`PERSON-0001` (`MAO Socheata`)**: point out to judges that by default the doctor **only sees Name, ID, and Visit Time** — **Blood Type, Allergies, Labs, and Medical History stay Locked**.
   - Click **`Scan Phone QR (Proximity)`** (or **`Scan Patient Fingerprint`** for elderly citizens without smartphones) → scan the real QR code from the mobile app (`Home` top QR icon) → show the medical record **unlocking for 15 minutes** and doctor notes/labs/e-Rx saving straight back to the mobile app.
4. **Ministry of Health Hub (`:4200`) (~60 sec)**
   - Switch to **`Security & Privacy`**: show the live access trail just created by the QR scan, and click **`🛡 Simulate Breach Block`** to prove unauthorized clinics are stopped.
   - Switch to **`MoH 2025–2034 Analytics`**: show how this single system implements **Strategies 6.1–6.3 (Patient Flow), 12.5 (Digital Payments), 14.3 (NSSF/IDPoor Interoperability), 17.5 (Collect Once, Use Many Times), 18.2 (Universal Patient ID), and 20.2–20.4 (Data Privacy)**.

---

## 4. Quick Q&A Cheat Sheet for Judges

- **"What if the clinic tries to read patient pain/history without permission?"**
  > Default Hospital Portal access is Zero-Trust locked to Name, ID, and Visit Time (`:4300`). Sensitive EHR fields require a 15-minute patient consent token unlocked only by proximity Phone QR scan or hardware USB Fingerprint scan for seniors, and every lookup is logged to both the Ministry console (`:4200`) and the citizen's phone (`Settings → CamDX Access History`).
- **"How do elderly citizens without smartphones unlock their data?"**
  > Dual inclusive authentication: smartphone users scan the hospital screen QR code with the in-app camera; elderly patients without smartphones use the hospital desk's biometric fingerprint scanner linked to their CamDX National ID.
- **"Why build two separate web portals (`:4200` and `:4300`) instead of one?"**
  > Separation of duties (`Strategy 20.2 & 20.4`): clinics (`:4300`) get a free, zero-install shared clinical portal branded with their own logo, while the Ministry (`:4200`) retains national oversight, NSSF/IDPoor interoperability analytics, and security audit governance without mixing clinical desk operations into Ministry governance.
- **"Does every rural clinic need expensive servers?"**
  > No (`Strategy 17.5: Collect Once, Use Many Times`). Clinics just log into the shared web portal (`:4300`), and the Spring Boot hub syncs records once into MoH/DHIS2 and CamDX Open APIs (`NSSF H-SPIS`, `IDPoor PMRS`).
