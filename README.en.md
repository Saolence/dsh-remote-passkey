<p align="center"><img src="icon.svg" width="84" alt="dsh-remote-passkey"></p>

<h1 align="center">dsh-remote-passkey</h1>

<p align="center"><strong>Sign in to DeepSeek Harness Desktop with a glance at Face ID or a touch of your fingerprint. One bookmark, no password to type.</strong></p>

<p align="center"><a href="README.md">简体中文</a> · <strong>English</strong></p>

<p align="center">
  <img alt="v0.1.2" src="https://img.shields.io/badge/version-0.1.2-176b75?style=flat-square">
  <img alt="DSH Desktop" src="https://img.shields.io/badge/host-DSH%20Desktop-7da1de?style=flat-square">
  <img alt="WebAuthn" src="https://img.shields.io/badge/passkeys-WebAuthn-2f6f4f?style=flat-square">
</p>

<p align="center"><img src="docs/preview.svg" width="640" alt="Phone and desktop connected by a bridge"></p>

## In one sentence

Bookmark `https://desk.example.com/` once. A signed-in browser opens your workspace immediately. When the session expires, choose **Sign in with a passkey** on the same page.

> Your computer still runs the workspace. Leave it on and provide an HTTPS domain and a network path from the browser to the computer.

## Why passkeys?

**Use the same gesture you use to unlock your device.** Choose Face ID on iPhone, Touch ID on Mac, or facial recognition, a fingerprint or a PIN with Windows Hello. Once enrolled, open your bookmark, select **用通行密钥登录** (sign in with a passkey) and follow the prompt.

**Your biometrics stay on your device.** After verifying you locally, the authenticator signs a fresh challenge. The workspace verifies that signature with a public key. It never receives your biometrics or device PIN. The browser checks the site domain, so a lookalike domain cannot request your real site’s passkey.

## When it helps

**You cleared Safari data.** Open your bookmark and confirm with Face ID, Touch ID or your device PIN. If you still have the passkey, you can sign in without the old cookie.

**DSH restarted on another port.** Point your gateway at a fixed port on the desktop. The optional relay follows the current DSH loopback port.

**You are replacing a phone.** Register and test a separate passkey first. A credential synced across devices occupies one entry. Removing it revokes every copy for future sign-ins.

## An everyday passkey and a backup

Give each credential a recognizable name in the plugin settings.

| Passkey name | Use |
| --- | --- |
| Apple · iCloud | Everyday access on Apple devices with Face ID or Touch ID |
| Windows Hello | Sign in on Windows with facial recognition, a fingerprint or a PIN |
| YubiKey | Keep a FIDO2-capable hardware key as an independent backup |
| Backup password manager | Create a separate passkey in another compatible password manager for recovery |

If your iPhone and Mac share one iCloud passkey, consider registering a separate hardware key. Keep your current session open while you test the backup in another browser.

## Install

Designed for **DeepSeek Harness Desktop**. The plugin declares no DSH version range and has been verified on `0.4.0-alpha.1`; other versions depend on the compatibility of their host interfaces. The browser needs WebAuthn, discoverable credentials and the `PublicKeyCredential` JSON methods.

Run this in the directory containing `dsh-remote-passkey-0.1.2.tgz`. If you have the source tree, [build the archive first](#build-from-source).

```bash
dsh plugin --profile desktop add "$PWD/dsh-remote-passkey-0.1.2.tgz"
```

Restart if prompted, then open **Settings → dsh-remote-passkey → Setup guide**. Both features default to off.

## Which switches do I need?

| Setup | Remote sign-in | LAN relay |
| --- | :---: | :---: |
| Your gateway already reaches DSH directly | On | Off |
| A separate gateway needs a fixed desktop port | On | On |
| You want a fixed port and the original sign-in page | Off | On |

Set up DNS and TLS first and allow the domain in DSH. The plugin leaves host trust and session lifetimes unchanged. You supply the network route.

### Example with Caddy on a router

Replace the example domain, gateway address `10.23.45.1` and desktop address `10.23.45.6` with your own values.

```text
Phone → HTTPS → Caddy → 10.23.45.6:3083 → current DSH loopback port
```

```caddyfile
desk.example.com {
    reverse_proxy 10.23.45.6:3083 {
        flush_interval -1
    }
}
```

1. In Network settings, enter `https://desk.example.com/` as the public HTTPS endpoint. Use the root URL without a subpath. Enable remote sign-in.
2. Enable the LAN relay. Set the local IPv4 address to `10.23.45.6`, the port to `3083` and the allowed gateway IPv4 address to `10.23.45.1`. Save and test the connection.
3. Open the domain on your phone. Choose **其他登录方式** (other sign-in methods) to authorize the first session with DSH. Go to the plugin settings on that domain, select **Add passkey**, name it and follow the device prompt.

Keep the original session open while testing sign-in in another browser.

> TLS terminates at Caddy. Use a trusted LAN or encrypted private network for the remaining hop. Restrict the port to your gateway, preserve Host and Origin, and keep token-bearing query strings out of access logs.

## Settings

| Feature | What it does |
| --- | --- |
| Passkeys | Register up to 16, view creation and last verification times, rename or revoke individually |
| Backup password | Set, change or disable it. The password option appears only on its configured origin |
| Login activity | Review the latest 100 plugin verification and management events |
| Connection details | Inspect active, total and rejected connections, the host port and recent errors |

## Who gets access?

**Every credential grants full access to the same DSH owner account.** Never give one to a guest. First registration requires an authenticated owner session. When the origin has a usable credential, changing credentials on that site requires fresh verification.

- Your device or password manager holds the private key. The plugin stores verification data including the public key. It never receives your biometrics or PIN.
- An optional password grants access on its own. Generate a unique random password of 15–128 characters. The host stores a salted scrypt verifier. Five consecutive mistakes pause password verification across the host for 15 minutes, even across restarts. Passkeys still work.
- If a device goes missing, remove its key and revoke its active sessions in DSH. Changing credentials does not invalidate existing cookies.
- Logs cover plugin events only. Failures are sampled at most once per second. Device labels are estimates. Logs may include key names but omit IP addresses, passwords, cookies and raw user agents.

## FAQ

**Does a successful connection test mean I am signed in?**

It confirms the gateway reaches this plugin instance from the host. You still need to sign in and check connectivity from your phone.

**Why does the root return HTTP 401?**

The sign-in screen is the body of the unauthenticated 401 response. Make sure your proxy passes that body through.

**Can I change domains?**

Check an alternative sign-in method first. The plugin checks the full HTTPS origin. Register again on the new domain and set a new backup password if needed.

**Why does the gateway return 502?**

Check the desktop and DSH, then open Connection details. `EADDRINUSE` means the port is busy. `ADDRESS_UNAVAILABLE` means the local address is missing. Verify the gateway source IP and firewall rules.

## Build from source

Use Node.js 22 or newer. Run these commands in the source directory. The first command preserves existing local settings.

```bash
cp -n cordis.patch.example.yml cordis.patch.yml
npm ci
npm test
npm run release
```

Run the [install command](#install) from `dist/`, which contains the archive and its SHA-256 checksum. The release script packages only listed files and substitutes a clean installation patch. Keep the local working directory private.
