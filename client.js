window.__ModuleLoader__.load({
  id: 'dsh-remote-passkey',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const ns = 'dshRemotePasskey';
    const zh = {
      guideTitle: "首次安装向导",
      begin: "开始配置",
      stepSite: "填写 HTTPS 根地址并保存。网关已直达工作台时可关闭局域网转发。",
      stepTest: "测试网关是否指向这台设备。",
      stepKey: "开启远程登录页，在该域名登录后添加第一把密钥。",
      doneSetup: "已完成。可再添加一把密钥，或选设备用密码。",
      addKey: "添加通行密钥",
      keyName: "密钥名称",
      rename: "重命名",
      keyRisk: "每把密钥都有完整所有者权限，请勿共享。最多 16 把。",
      lastUse: "最近验证",
      never: "暂无记录",
      password: "备用密码",
      setPassword: "设置备用密码",
      disablePassword: "停用备用密码",
      pwHelp: "可单独登录并获得完整权限。请使用密码管理器生成 15–128 位独立密码。连续输错 5 次将暂停密码登录 15 分钟。",
      again: "再次输入新密码",
      newPw: "新密码",
      different: "两次密码不一致或长度不符合要求。",
      disabledPw: "未设置",
      enabledPw: "已设置",
      until: "暂停至",
      events: "登录安全日志",
      emptyLog: "暂无登录记录",
      logNote: "仅含本插件最近 100 条验证与管理事件。连续失败每秒最多记一条。设备信息由浏览器提供，仅供参考。",
      ok: "成功",
      failedEvent: "失败",
      limited: "尝试过于频繁，请稍后再试",
      login: "通行密钥登录",
      register: "添加密钥",
      confirm: "身份复核",
      verify: "请使用已有通行密钥确认身份。",
      currentPw: "当前备用密码",
      usePw: "改用备用密码验证",
      applyNow: "确认",
      changed: "已更新",
      errorOp: "未完成，请检查身份验证、密钥名称或域名后重试。",
      lockWarning: "请先确认仍有其他登录方式。已登录的会话将保留。",
      reload: "刷新日志",
      more: "查看更多",
      createdAt: "添加于",
      onSite: "请打开访问域名，在「设置 → 远程访问」管理登录方式。",
      entry: "远程访问",
      home: "打开工作台",
      copy: "复制地址",
      copied: "已复制",
      copyFail: "无法复制，请长按或选中链接复制。",
      tested: "已连接到这台设备",
      failedTest: "未找到这台设备，请检查域名和反向代理。",
      readyLine: "本机转发正常。点击测试连接，检查外部地址。",
      setup: "展开网络设置，填写访问地址并选择所需功能。",
      advanced: "网络设置",
      stats: "连接详情",
      access: "通行密钥",
      unbound: "尚未绑定",
      bound: "已绑定",
      bind: "绑定通行密钥",
      openSite:'打开域名后在设置中绑定', unsupported:'浏览器不支持通行密钥，请升级浏览器。', registered:'绑定成功', cancelled:'已取消或超时，可重试。', registerError:'绑定未完成，请核对登录状态后重试。',
      intro: "此密钥可获得完整工作台权限，仅限个人设备。清除浏览器数据后，也能用指纹、面容或设备密码登录。请在已登录的浏览器中绑定。",
      boundNote: "清除网站数据后，打开同一个域名，验证身份即可登录。",
      mismatch: "密钥属于其他域名。请先核对访问地址。",
      remove: "移除密钥",
      removeInfo: "移除后无法再用这把密钥登录。已登录的设备不会退出。",
      proceed: "确认移除",
      retry: "重新读取",
      waitKey: "请在网络设置中启用远程登录页并配置 HTTPS 地址。",
      domainHelp: "仅修改「远程访问」的配置。请先确认网关指向这台电脑，且 DSH 已允许该域名。换域名后需重新绑定密钥。",
      choose: "从本机网卡填入",
      relay: "本机转发",
      note: "保存后请在上方测试连接。",
      unavailableKey: "通行密钥服务暂不可用。",
      keyHelp: "请先验证外部地址可以访问。",
      TIMEOUT: "测试超时",
      TLS_ERROR: "TLS 握手失败，请检查证书。",
      UNREACHABLE: "无法连接入口",
      title: "远程访问",
      READY: "运行中",
      OFF: "已停用",
      STARTING: "启动中",
      ERROR: "运行异常",
      pending: "正在连接…",
      offline: "状态不可用，正在重试",
      active: "当前 TCP 连接",
      total: "累计连接",
      rejected: "已拒绝",
      hostPort: "内部端口",
      last: "最近错误",
      network: "局域网转发",
      refresh: "刷新网卡",
      discovering: "正在读取网卡…",
      empty: "未找到可用网卡，请手动填写。",
      fill: "填入",
      gateway: "网关",
      unknown: "未知",
      hint: "选择网卡只会填入草稿。默认网关可能与反向代理不同，请核对来源地址。",
      domain: "外部 HTTPS 入口",
      url: "根地址",
      UNTRUSTED: "域名未受信任，请检查可信主机设置。",
      NOT_CONFIGURED: "尚未配置",
      INVALID_URL: "请输入完整的 HTTPS 根地址，不含账号、路径、参数或片段。",
      UNAVAILABLE: "服务不可用，请检查宿主连接。",
      cancel: "取消",
      test: "测试连接",
      testing: "正在测试…",
      examples: "网关反向代理示例",
      proxy: "示例跟随草稿。仅在可信网络内使用 HTTP 转发。Nginx 证书路径需按实际环境修改。",
      placeholder: "请将 dsh.example.com 替换为实际域名。",
      denied: "端口访问被拒绝",
      inUse: "端口已被占用",
      noAddr: "本机地址不可用",
      noHost: "内部服务拒绝连接",
      timeout: "连接超时",
      dirty: '未保存', same: '网关地址不能与本机地址相同。', disabledSaved: '已保存停用配置。',
      keySwitch: '启用远程登录页', keyHint: '在访问域名显示登录页。关闭后暂停通行密钥和密码登录，保留凭据及现有会话。', relayOff:'本机转发已关闭。如有独立网关，仍可测试访问地址。', relayState:'转发',
      enabled: '启用局域网转发', target: '目标自动跟随 DSH 桌面端的回环地址和端口。',
      bindAddress: '本机监听 IPv4', allowedSource: '唯一允许的网关 IPv4',
      port: '监听端口', maxConnections: '最大并发连接数',
      guide: '填写本机网卡地址和网关连接本机时的来源地址。仅支持 RFC 1918 或 CGNAT 地址，停用时可留空。',
      ipError: '请输入单个 RFC 1918 或 CGNAT IPv4 地址。', range: '请输入范围内的整数。',
      warning: '保存可能中断当前远程连接。请先确认可以从桌面端恢复配置。',
      save: '保存配置', reset: '放弃修改', saving: '正在保存…', saved: '已保存，连通性待验证。',
      loading: '正在读取配置…', unavailable: '此客户端无法读取转发配置。', readonly: '当前配置为只读。',
      stale: '其他客户端已更新配置。请记下草稿，放弃修改后重新编辑。',
      refused: '宿主未接受修改，请核对地址和端口。', failed: '未能确认保存结果，请检查连接后重新读取配置。',
      needAddress: '填写有效的本机地址和端口后可查看示例。',
    };
    const en = {
      guideTitle: "Setup guide",
      begin: "Configure",
      stepSite: "Save the HTTPS address. Leave forwarding off for a direct gateway.",
      stepTest: "Verify that the gateway reaches this device.",
      stepKey: "Enable the login page and add your first key on that domain.",
      doneSetup: "Setup complete. Consider a second passkey or a backup password.",
      addKey: "Add passkey",
      keyName: "Passkey name",
      rename: "Rename",
      keyRisk: "Each key grants owner access. Do not share it. Limit 16.",
      lastUse: "Last verified",
      never: "No activity",
      password: "Backup password",
      setPassword: "Set backup password",
      disablePassword: "Disable password",
      pwHelp: "Grants full access. Use a unique 15–128 character password. Five failures pause password login for 15 minutes.",
      again: "Repeat new password",
      newPw: "New password",
      different: "Check length and matching passwords.",
      disabledPw: "Not set",
      enabledPw: "Set",
      until: "Paused until",
      events: "Login activity",
      emptyLog: "No activity yet",
      logNote: "Last 100 plugin events. Failures sampled once a second. Device labels are approximate.",
      ok: "Success",
      failedEvent: "Failed",
      limited: "Try again later",
      login: "Passkey login",
      register: "Registration",
      confirm: "Identity check",
      verify: "Confirm using an existing passkey.",
      currentPw: "Current backup password",
      usePw: "Verify with backup password",
      applyNow: "Confirm",
      changed: "Updated",
      errorOp: "Check verification, name and domain, then try again.",
      lockWarning: "Check another way to sign in. Active sessions remain valid.",
      reload: "Refresh",
      more: "Show more",
      createdAt: "Added",
      onSite: "Manage login methods in Settings on your configured domain.",
      entry: "Remote access",
      home: "Open workspace",
      copy: "Copy link",
      copied: "Copied",
      copyFail: "Select the link to copy it manually.",
      tested: "Connected to this host",
      failedTest: "Check the domain and reverse proxy.",
      readyLine: "Relay running. Test the public address to verify access.",
      setup: "Choose your address and features in Network settings.",
      advanced: "Network settings",
      stats: "Connection details",
      access: "Passkey",
      unbound: "Not registered",
      bound: "Registered",
      bind: "Create passkey",
      openSite:'Open site to register in Settings', unsupported:'Update your browser to register a passkey.', registered:'Passkey registered', cancelled:'Cancelled or timed out. Try again.', registerError:'Check your sign-in and try again.',
      intro: "Only register on a personal device. This grants full access. Sign in after clearing cookies with your fingerprint, face or device PIN. Register in a signed-in browser.",
      boundNote: "Open this same domain after clearing cookies to sign in again.",
      mismatch: "This passkey belongs to another domain. Check your URL.",
      remove: "Remove passkey",
      removeInfo: "This stops future sign-ins with this passkey. Existing sessions remain active.",
      proceed: "Confirm removal",
      retry: "Retry",
      waitKey: "Enable remote sign-in and configure the HTTPS address in Network settings.",
      domainHelp: "Changes only dsh-remote-passkey. Point the gateway here and allow this host in DSH first. A new domain requires a new passkey.",
      choose: "Fill from a network interface",
      relay: "Local relay",
      note: "Test the address after saving.",
      unavailableKey: "Passkey service unavailable.",
      keyHelp: "Verify the public address first.",
      TIMEOUT: "Request timed out",
      TLS_ERROR: "TLS handshake failed. Check the certificate.",
      UNREACHABLE: "Endpoint unreachable",
      title: "dsh-remote-passkey",
      READY: "Ready",
      OFF: "Off",
      STARTING: "Starting",
      ERROR: "Error",
      pending: "Connecting…",
      offline: "Status unavailable. Retrying…",
      active: "Active TCP",
      total: "Total",
      rejected: "Rejected",
      hostPort: "Internal port",
      last: "Last error",
      network: "LAN relay",
      refresh: "Refresh interfaces",
      discovering: "Reading interfaces…",
      empty: "No eligible interface found. Enter addresses manually.",
      fill: "Use",
      gateway: "Gateway",
      unknown: "Unknown",
      hint: "Selecting an interface only fills the draft. Verify the source address if your proxy differs from the default gateway.",
      domain: "Public HTTPS endpoint",
      url: "Root URL",
      UNTRUSTED: "Domain not trusted. Check the trusted hosts.",
      NOT_CONFIGURED: "Not configured",
      INVALID_URL: "Enter an HTTPS root URL without credentials, paths, queries or fragments.",
      UNAVAILABLE: "Service unavailable. Check the host connection.",
      cancel: "Cancel",
      test: "Test connection",
      testing: "Testing…",
      examples: "Gateway reverse proxy examples",
      proxy: "Examples follow your draft. Use HTTP forwarding only on a trusted network. Adjust the Nginx certificate paths.",
      placeholder: "Replace dsh.example.com with your domain.",
      denied: "Permission denied",
      inUse: "Port already in use",
      noAddr: "Local address unavailable",
      noHost: "Internal service refused the connection",
      timeout: "Connection timed out",
      dirty: 'Unsaved', same: 'Enter a gateway address different from the local address.', disabledSaved: 'Disabled setting saved.',
      keySwitch: 'Enable remote sign-in', keyHint: 'Show the login screen on this domain. Turning it off retains the key and active sessions.', relayOff:'Relay off. You can still test an independently routed address.', relayState:'Relay',
      enabled: 'Enable LAN relay', target: 'The relay follows the DSH desktop loopback address and port automatically.',
      bindAddress: 'Local IPv4 address', allowedSource: 'Only allowed gateway IPv4',
      port: 'Listening port', maxConnections: 'Concurrent connection limit',
      guide: 'Enter the local interface address and the gateway’s source address as seen by this computer. Use RFC 1918 or CGNAT addresses. Both can be blank when disabled.',
      ipError: 'Enter one RFC 1918 or CGNAT IPv4 address.', range: 'Enter a whole number in range.',
      warning: 'Saving may disconnect this session. Make sure you can restore settings from the desktop first.',
      save: 'Save settings', reset: 'Discard changes', saving: 'Saving…', saved: 'Saved. Connectivity not yet verified.',
      loading: 'Loading settings…', unavailable: 'Relay settings are unavailable on this client.', readonly: 'These settings are read-only.',
      stale: 'Settings changed elsewhere. Copy your draft, discard changes and edit again.',
      refused: 'The host declined the changes. Check the addresses and port.', failed: 'Save could not be confirmed. Check the connection and reopen settings.',
      needAddress: 'Enter a valid local address and port to see the example.',
    };

    function privateIPv4(value) {
      const parts = value.split('.');
      if (parts.length !== 4 || parts.some(x => !/^(0|[1-9]\d{0,2})$/.test(x) || Number(x) > 255)) return false;
      const [a, b] = parts.map(Number);
      return a === 10 || (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
    }

    const fields = [
      ['bindAddress', '192.168.1.20'], ['allowedSource', '192.168.1.1'],
      ['port', '1024–65535', 1024, 65535], ['maxConnections', '8–512', 8, 512],
    ];
    const styles = `
      .dn-relay {display:grid;gap:12px;min-width:0;color:var(--dsw-alias-label-primary);font-size:14px;line-height:1.5;overflow-wrap:anywhere}
      .dn-relay small {display:block;color:var(--dsw-alias-label-secondary);font-size:13px}
      .dn-relay .dn-row {display:flex;align-items:center;gap:10px;flex-wrap:wrap}
      .dn-relay .dn-fields {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:12px 16px}
      .dn-relay label {min-width:0;font-weight:500}
      .dn-relay input:is([type=text],[type=password]),.dn-relay button {font:inherit;color:inherit;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:transparent;padding:6px 12px}
      .dn-relay input:is([type=text],[type=password]) {box-sizing:border-box;display:block;width:100%;margin-top:5px;font-weight:400;font-variant-numeric:tabular-nums}
      .dn-relay input[type=checkbox] {width:17px;height:17px;margin:0;accent-color:var(--dsw-alias-state-business-primary)}
      .dn-relay button,.dn-relay summary {cursor:pointer}
      .dn-relay button.dn-primary,.dn-relay button[type=submit] {background:var(--dsw-alias-label-primary);color:var(--dsw-alias-label-primary-inverted)}
      .dn-relay button:enabled:hover {opacity:.85}
      .dn-relay :disabled {opacity:.55;cursor:default}
      .dn-relay :focus-visible {outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}
      .dn-relay .dn-error {color:var(--dsw-alias-state-error-primary)}
      .dn-relay details {padding-top:12px;border-top:1px solid var(--dsw-alias-border-l2);min-width:0}
      .dn-relay summary {margin-bottom:6px}
      .dn-relay pre {background:var(--dsw-alias-card-fill);padding:12px;border-radius:8px;white-space:pre-wrap;font-size:13px}
      .dn-relay {padding:8px 0;gap:14px;grid-template-columns:minmax(0,1fr);container-type:inline-size}
      .dn-relay h2,.dn-relay h3 {margin:0;font-size:14px;font-weight:500}
      .dn-relay h2 {font-size:18px;line-height:28px}
      .dn-relay .dn-card {display:grid;gap:14px;min-width:0;grid-template-columns:minmax(0,1fr);padding:16px;border:1px solid var(--dsw-alias-settings-card-stroke);background:var(--dsw-alias-settings-card-fill);border-radius:var(--dsw-radius-xl,14px)}
      .dn-relay .dn-spread {justify-content:space-between}
      .dn-relay .dn-stats {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:0}
      .dn-relay dt {font-size:12px;color:var(--dsw-alias-label-secondary)}
      .dn-relay dd {font-size:21px;font-variant-numeric:tabular-nums;margin:2px 0 0;line-height:1.25}
      .dn-relay .dn-live {font-size:13px;display:inline-flex;align-items:center;gap:7px}
      .dn-relay .dn-live::before {content:"";width:7px;height:7px;border-radius:50%;background:currentColor;flex:none}
      .dn-relay .dn-ready {color:var(--dsw-alias-state-success-primary,var(--dsw-alias-state-business-primary))}
      .dn-relay .dn-choice {padding:9px 0;border-bottom:1px solid var(--dsw-alias-border-l2);font-variant-numeric:tabular-nums}
      .dn-relay .dn-inset {padding:12px;background:var(--dsw-alias-card-fill);border-radius:10px;display:grid;gap:8px}
      .dn-relay pre {overflow:auto;white-space:pre;max-width:100%;box-sizing:border-box;margin:0}
      @container (max-width:460px) {.dn-relay .dn-stats {grid-template-columns:repeat(2,minmax(0,1fr))}.dn-relay .dn-card {padding:12px}.dn-relay .dn-fields {grid-template-columns:minmax(0,1fr)}}
      .dn-relay {--ink:var(--dsw-alias-label-primary);--line:var(--dsw-alias-border-l2);--accent:var(--dsw-alias-state-business-primary,#3366d6)}
      .dn-relay .dn-card {padding:18px;gap:12px}
      .dn-relay .dn-heading {display:flex;align-items:center;gap:10px;font-size:16px;font-weight:600}
      .dn-relay .dn-heading svg {color:var(--accent);flex:none}
      .dn-relay .dn-url {font-size:clamp(16px,4cqi,22px);font-weight:550;letter-spacing:-.02em;line-height:1.4;overflow-wrap:anywhere}
      .dn-relay .dn-action,.dn-relay button {display:inline-flex;align-items:center;justify-content:center;min-height:36px;box-sizing:border-box;line-height:1.4;text-decoration:none;font-weight:500;max-width:100%;padding:7px 13px;border-radius:9px;font-size:13px}
      .dn-relay .dn-action {background:#245bc4;color:#fff}
      .dn-relay .dn-action:hover {filter:brightness(.93)}
      .dn-relay .dn-live {padding:4px 10px;border-radius:20px;background:color-mix(in srgb,currentColor 8%,transparent);font-size:12px}
      .dn-relay .dn-advanced {border:1px solid var(--line);border-radius:14px;padding:0}
      .dn-relay .dn-advanced>summary {padding:15px 18px;margin:0;font-weight:500}
      .dn-relay .dn-advanced[open]>summary {border-bottom:1px solid var(--line)}
      .dn-relay .dn-advanced>.dn-card {border:0;background:none}
      .dn-relay .dn-stack {display:grid;min-width:0;gap:12px}
      .dn-relay .dn-danger {color:var(--dsw-alias-state-error-primary,#c44343)}
      .dn-relay .dn-actions {gap:8px}
      .dn-relay .dn-actions:empty {display:none}
      @container (max-width:460px) {.dn-relay .dn-stats {grid-template-columns:repeat(2,minmax(0,1fr))}.dn-relay .dn-card {padding:14px}.dn-relay .dn-fields {grid-template-columns:minmax(0,1fr)}.dn-relay .dn-actions>* {flex:auto;min-height:42px}.dn-relay input:is([type=text],[type=password]) {font-size:16px}}
    `;
    async function call(ctx, action, input = {}) {
      let response;
      try {
        response = await fetch('/api/dsh-remote-passkey/control', {
          method: 'POST', credentials: 'same-origin', signal: AbortSignal.timeout(12000),
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ action, input }),
        });
      } catch { throw new Error('UNAVAILABLE'); }
      const body = await response.json().catch(() => null);
      if (!body || body.ok !== true) throw new Error(body?.error ?? 'UNAVAILABLE');
      return body.data;
    }

    function heading(label, key) {
      return h('h3', {className:'dn-heading'}, h('svg', {width:21,height:21,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
        h('path',{d:key ? 'M14 13a6 6 0 1 0-3-3l-8 8v4h4v-3h3v-2z M17 7h.01' : 'M3 17h18M3 12q9-14 18 0M6 9v11M18 9v11M10 6v11M14 6v11'})),label);
    }
    const action = (href, label) => h('a', {className:'dn-action',href,target:'_blank',rel:'noopener noreferrer'}, label, ' ↗');
    function Copy({ text, label, t }) {
      const [notice, set] = React.useState('');
      React.useEffect(() => { if (notice) { const timer = setTimeout(() => set(''), 3000); return () => clearTimeout(timer); } }, [notice]);
      return h(React.Fragment,null,h('button',{type:'button',onClick:async()=>{try {await navigator.clipboard.writeText(text);set('copied');}catch{set('copyFail');}}},notice==='copied'?t(notice):label),
        notice==='copyFail' && h('small',{role:'status'},t(notice),' ',text));
    }
    function Access({ ctx, url, t, state, onTest }) {
      const [result, set] = React.useState(null);
      async function test() {
        set({message:'testing'});
        try { const {ok,status,ms} = await call(ctx,'test'); onTest(ok); set({message:ok?'tested':'failedTest',ok,info:ok?ms+' ms':'HTTP '+status}); }
        catch (err) { onTest(false); set({message:['UNTRUSTED','TLS_ERROR','TIMEOUT','UNREACHABLE'].includes(err.message)?err.message:'failedTest',ok:false}); }
      }
      return h('section',{className:'dn-card'},
        h('div',{className:'dn-row dn-spread'},heading(t('entry')), h('span',{className:'dn-live '+(state==='READY'?'dn-ready':'')},t('relayState')+' · '+t(state))),
        url && h('div',{className:'dn-url'},new URL(url).host),
        h('small',{role:'status',className:result?.ok===false?'dn-error':result?.ok?'dn-ready':''},result?t(result.message):url?t(state==='OFF'?'relayOff':state==='READY'?'readyLine':state):t('setup'),result?.info && ' · '+result.info),
        url && h('div',{className:'dn-row dn-actions'},action(url,t('home')),h(Copy,{text:url,label:t('copy'),t}),h('button',{type:'button',className:'dn-test',disabled:result?.message==='testing',onClick:test},t('test'))));
    }
    function Page({ ctx, form, t }) {
      const [status, setStatus] = React.useState(null);
      const [tested, setTested] = React.useState('');
      const [bound, setBound] = React.useState(false);
      const root = React.useRef(null);
      function jump(selector) {
        const el = root.current?.querySelector(selector);
        if (!el) return;
        if (el.tagName === 'DETAILS') el.open = true;
        el.scrollIntoView({block:'nearest'});
        el.querySelector('input,button')?.focus({preventScroll:true});
      }
      const [offline, setOffline] = React.useState(false);
      React.useEffect(() => {
        let disposed = false, running = false;
        async function poll() {
          if (running || document.hidden) return;
          running = true;
          try {
            const next = await call(ctx, 'status');
            if (disposed) return;
            setStatus(next);
            setOffline(false);
          } catch { if (!disposed) setOffline(true); }
          finally { running = false; }
        }
        poll();
        document.addEventListener('visibilitychange', poll);
        const timer = setInterval(poll, 5000);
        return () => { disposed = true; clearInterval(timer); document.removeEventListener('visibilitychange', poll); };
      }, [ctx]);
      const state = offline ? 'offline' : status?.state ?? 'pending';
      const reasons = { EACCES: 'denied', EADDRINUSE: 'inUse', EADDRNOTAVAIL: 'noAddr', ECONNREFUSED: 'noHost', ETIMEDOUT: 'timeout' };
      const reason = reasons[status?.error];
      const url = offline ? '' : endpoint(status?.publicUrl)?.href;
      return h('div', { className: 'dn-relay',ref:root }, h('style', null, styles),
        status && h(Guide,{t,url,enabled:status.passkeyEnabled,bound,verified:!!url && tested===url,jump}),
        h(Access,{key:state+url,ctx,url,state,t,onTest:ok=>setTested(ok?url:'')}),
        state==='ERROR' && h('small',{role:'alert',className:'dn-error'},reason?t(reason):status.error),
        h(Security,{t,url:status?.passkeyEnabled ? url : '',ready:status?.passkeysReady,onBound:setBound}),
        h(Panel,{ctx,form,t}),
        h('details',{className:'dn-advanced'},h('summary',null,t('stats')),h('div',{className:'dn-card'},
          h('dl', { className: 'dn-stats' }, ['active', 'total', 'rejected', 'hostPort'].map(key =>
            h('div', { key }, h('dt', null, t(key)), h('dd', null, offline ? '—' : status?.[key] ?? '—')))),
          status?.error && h('small', { className: 'dn-error' }, t('last'), ' · ', reason ? t(reason) : status.error,
            status.lastErrorAt && ` · ${new Date(status.lastErrorAt).toLocaleString()}`))),
      );
    }
    function Interfaces({ ctx, t, locked, fill }) {
      const [refresh, setRefresh] = React.useState(0);
      const [data, setData] = React.useState(null);
      React.useEffect(() => {
        let disposed = false;
        call(ctx, 'discover').then(value => { if (!disposed) setData(value); },
          () => { if (!disposed) setData(false); });
        return () => { disposed = true; };
      }, [ctx, refresh]);
      const rows = data?.interfaces?.filter(item => privateIPv4(item.address)) ?? [];
      return h('div', null, h('div', { className: 'dn-row dn-spread' }, h('h3', null, t('network')),
        h('button', { type: 'button', disabled: data === null, onClick: () => { setData(null); setRefresh(refresh + 1); } },
          t(data === null ? 'discovering' : 'refresh'))),
        rows.map(({ name, address, gateway }) => {
          const source = gateway || data.gateway || '';
          return h('div', { key: name + address, className: 'dn-row dn-spread dn-choice' },
            h('div', null, `${name} · ${address}`, h('small', null, t('gateway'), ' · ', source || t('unknown'))),
            h('button', { type: 'button', disabled: locked, onClick: () => fill({ bindAddress: address, allowedSource: source }) }, t('fill')));
        }),
        data !== null && h('small', { role: 'status' }, t(!data ? 'UNAVAILABLE' : rows.length ? 'hint' : 'empty')));
    }

    function endpoint(value) {
      if (!/^https:[/][/][a-z0-9.-]+(?::[0-9]+)?[/]?$/i.test(value)) return null;
      try {
        const url = new URL(value);
        return url.hostname.includes('.') && !/^[0-9.]+$/.test(url.hostname) && url.port !== '0' &&
          url.hostname.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)) ? url : null;
      } catch { return null; }
    }

    function Examples({ t, parsed, address, port }) {
      const host = parsed?.hostname ?? 'dsh.example.com';
      const upstream = `${address}:${port}`;
      return h('details', null, h('summary', null, t('examples')),
        privateIPv4(address) && port ? h(React.Fragment, null,
          h('small', null, t('proxy')), !parsed && h('small', null, t('placeholder')),
          h('h3', null, 'Caddy'),
          h('pre', null, `${parsed?.host ?? host} {
    reverse_proxy ${upstream} {
        flush_interval -1
    }
}`),
          h('h3', null, 'Nginx'),
          h('pre', null, `server {
    listen ${parsed?.port || 443} ssl;
    server_name ${host};
    ssl_certificate /etc/letsencrypt/live/${host}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${host}/privkey.pem;

    location / {
        proxy_pass http://${upstream};
        proxy_http_version 1.1;
        proxy_set_header Host $http_host;
        proxy_set_header X-Forwarded-Proto https;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_buffering off;
        proxy_read_timeout 3600s;
    }
}`)) : h('small', null, t('needAddress')));
    }

    function Panel({ ctx, form, t }) {
      const id = React.useId();
      const subscribe = React.useCallback(listener => form.subscribe(listener), [form]);
      const snapshot = React.useSyncExternalStore(subscribe, () => form.getSnapshot());
      const [draft, setDraft] = React.useState(null);
      const [feedback, setFeedback] = React.useState(null);
      const [scan, setScan] = React.useState(false);
      if (snapshot.status !== 'ready' || !snapshot.value) {
        return h('div', { role: 'status' }, t(snapshot.status === 'loading' ? 'loading' : 'unavailable'));
      }
      const base = draft?.base ?? snapshot.value;
      const values = draft?.values ?? base;
      const stale = draft && draft.revision !== snapshot.revision;
      const busy = feedback === 'saving';
      const locked = busy || !snapshot.writable || !!stale;
      const errors = {};
      const domain = String(values.domain ?? '').trim();
      const parsed = endpoint(domain);
      if ((domain || values.passkeyEnabled) && !parsed) errors.domain = 'INVALID_URL';
      const normalized = { passkeyEnabled: !!values.passkeyEnabled, enabled: values.enabled, domain: parsed?.href ?? domain };
      for (const [key, , min, max] of fields) {
        const raw = String(values[key]).trim();
        if (min === undefined) {
          normalized[key] = raw;
          if ((raw || values.enabled) && !privateIPv4(raw)) errors[key] = 'ipError';
        } else {
          normalized[key] = Number(raw);
          if (!/^\d+$/.test(raw) || Number(raw) < min || Number(raw) > max) errors[key] = 'range';
        }
      }
      if (normalized.bindAddress && normalized.bindAddress === normalized.allowedSource) errors.allowedSource = 'same';
      const ops = Object.keys(normalized).filter(key => normalized[key] !== base[key])
        .map(key => ({ op: 'set', path: [key], value: normalized[key] }));
      const canSave = !locked && !stale && ops.length > 0 && !Object.keys(errors).length;
      function change(patch) {
        setFeedback(null);
        setDraft({ base, revision: draft?.revision ?? snapshot.revision, values: { ...values, ...patch } });
      }
      async function save(event) {
        event.preventDefault();
        if (!canSave || !draft) return;
        setFeedback('saving');
        try {
          if (await form.mutate(ops, draft.revision)) {
            setDraft(null);
            setFeedback('saved');
          } else setFeedback('refused');
        } catch { setFeedback('failed'); }
      }
      const message = busy ? 'saving' : !snapshot.writable ? 'readonly' : stale ? 'stale' : feedback;
      const error = ['failed', 'refused', 'stale'].includes(message);
      return h('details',{className:'dn-advanced dn-network'},h('summary',null,t('advanced'),ops.length>0?' · '+t('dirty'):''),
        h('form', { className: 'dn-card', onSubmit: save },
        h('label',null,t('domain'),h('input',{type:'text',inputMode:'url',autoComplete:'off',spellCheck:false,placeholder:'https://dsh.example.com',value:values.domain ?? '',disabled:locked,'aria-invalid':!!errors.domain,onChange:e=>change({domain:e.target.value})})),
        h('small',{className:errors.domain?'dn-error':''},t(errors.domain || 'domainHelp')),
        h('div',null,h('label',{className:'dn-row'},h('input',{type:'checkbox',checked:!!values.passkeyEnabled,disabled:locked,onChange:e=>change({passkeyEnabled:e.target.checked})}),t('keySwitch')),h('small',null,t('keyHint'))),
        h('div', null, h('label', { className: 'dn-row' },
          h('input', { type: 'checkbox', checked: values.enabled, disabled: locked,
            onChange: e => change({ enabled: e.target.checked }) }), t('enabled'), ops.length > 0 && h('small', null, t('dirty'))),
          h('small', null, t('target'))),
        h('details',{onToggle:e=>setScan(e.currentTarget.open)},h('summary',null,t('choose')),scan && h(Interfaces,{ctx,t,locked,fill:change})),
        h('div', { className: 'dn-fields' }, fields.map(([key, hint, min]) => {
          const errId = `${id}-${key}`;
          return h('label', { key }, t(key), min && ` (${hint})`,
            h('input', { type: 'text', disabled: locked, autoComplete: 'off',
              inputMode: min ? 'numeric' : 'decimal', placeholder: hint, value: values[key],
              'aria-invalid': !!errors[key], 'aria-describedby': errors[key] ? errId : undefined,
              onChange: e => change({ [key]: e.target.value }) }),
            errors[key] && h('small', { id: errId, className: 'dn-error' }, t(errors[key])));
        })),
        h('small', null, t('guide')),
        h(Examples,{t,parsed,address:normalized.bindAddress,port:errors.port?null:normalized.port}),
        ops.some(op => !['domain','passkeyEnabled'].includes(op.path[0])) && (base.enabled || values.enabled) && h('div', { role: 'note' }, t('warning')),
        h('div', { className: 'dn-row' },
          h('button', { type: 'submit', disabled: !canSave }, t('save')),
          draft && h('button', { type: 'button', disabled: busy, onClick: () => { setDraft(null); setFeedback(null); } }, t('reset')),
          h('small', { role: 'status', className: error ? 'dn-error' : undefined }, message && t(message))),
        feedback==='saved' && h('small',null,t('note'))));
    }
    function Guide({t,url,enabled,bound,verified,jump}) {
      const first = React.useRef(!url);
      const stage = !url ? 0 : !verified ? 1 : !enabled || !bound ? 2 : 3;
      const steps = ['stepSite','stepTest','stepKey'];
      return h('details',{className:'dn-advanced',open:first.current || undefined},
        h('summary',null,t('guideTitle')),
        h('div',{className:'dn-card'},steps.map((step,i)=>h('div',{key:step,className:'dn-inset'},
          h('span',null,i<stage?'✓ ':`${i+1}. `,t(step)),
          i===stage && h('button',{type:'button',onClick:e=>{
            const root=e.target.closest('.dn-relay');
            if(i===1) root.querySelector('.dn-test')?.click();
            jump(i===1?'.dn-test':i===2 && enabled?'.dn-security':'.dn-network');
          }},t(i===1?'test':i===2 && enabled?'access':'begin')))),
          stage===3 && h('strong',{role:'status'},t('doneSetup'))));
    }
    async function remote(path,body) {
      const r=await fetch('/dsh-remote-passkey/'+path,{method:'POST',credentials:'same-origin',redirect:'error',cache:'no-store',
        signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json','X-Remote-Passkey':'manage'},body:JSON.stringify(body)});
      if(!r.ok) throw Error(r.status===429?'limited':'errorOp');
      return r.json();
    }
    async function assertion() {
      const options=await remote('confirm/options',{});
      const result=await navigator.credentials.get({publicKey:PublicKeyCredential.parseRequestOptionsFromJSON(options)});
      return {challenge:options.challenge,response:result.toJSON()};
    }
    function Events({t,revision}) {
      const [open,toggle]=React.useState(false), [logs,show]=React.useState(null), [count,limit]=React.useState(10);
      const [refresh,reload]=React.useState(0);
      React.useEffect(()=>{
        if(!open) return;
        let active=true;
        remote('manage',{action:'events'}).then(x=>{if(active) show(x.events)}).catch(()=>{if(active) show(false)});
        return ()=>{active=false};
      },[open,refresh,revision]);
      return h('details',{className:'dn-advanced',onToggle:e=>toggle(e.currentTarget.open)},h('summary',null,t('events')),
        h('div',{className:'dn-card'},h('small',null,t('logNote')),h('button',{onClick:()=>reload(refresh+1)},t('reload')),
          !logs?.length ? h('small',{role:'status'},t(logs===null?'loading':logs===false?'errorOp':'emptyLog')) : logs.slice(0,count).map((row,i)=>h('div',{key:i,className:'dn-choice'},
            h('div',{className:'dn-row dn-spread'},h('strong',null,t(row.action),row.name?' · '+row.name:''),h('span',{className:row.result==='ok'?'dn-ready':'dn-error'},t(row.result==='failed'?'failedEvent':row.result))),
            h('small',null,new Date(row.at).toLocaleString(),' · ',row.device))),
          logs?.length>count && h('button',{onClick:()=>limit(count+10)},t('more'))));
    }
    function Security({t,url,ready,onBound}) {
      const [data,set]=React.useState(null), [edit,select]=React.useState(null), [busy,lock]=React.useState(false);
      const [notice,notify]=React.useState(''), [byPassword,choose]=React.useState(false);
      const origin=url && new URL(url).origin;
      const local=origin===location.origin;
      const recovery=location.hostname==='127.0.0.1';
      const keys=data?.keys || [], backup=data?.password;
      const haveKey=keys.some(k=>k.origin===origin), havePw=backup?.origin===origin && !!origin;
      const proofRequired=local && (haveKey || havePw);
      const passwordProof=proofRequired && havePw && (!haveKey || byPassword);
      const mode=edit?.mode, setting=mode==='setPassword', adding=mode==='addKey';
      async function refresh() {
        try { set(await remote('manage',{action:'info'})); } catch { set(false); }
      }
      React.useEffect(()=>{ if(ready) refresh(); },[ready]);
      React.useEffect(()=>{ onBound(haveKey || havePw); },[haveKey,havePw]);
      function start(mode,row) { select(mode?{mode,row}:null); choose(false); notify(''); }
      function button(label,row,style) { return h('button',{type:'button',disabled:busy,className:style,onClick:()=>start(label,row)},t(label)); }
      async function submit(e) {
        e.preventDefault(); if(busy) return;
        const form=e.currentTarget.elements;
        const value=form.namedItem('newSecret')?.value, name=form.namedItem('label')?.value.trim();
        if(setting && (value!==form.namedItem('repeat')?.value || [...value.trim()].length<15)) return notify('different');
        if(name!==undefined && (!name || keys.some(k=>k.id!==edit.row?.id && k.name===name))) return notify('errorOp');
        lock(true); notify('');
        try {
          const proof=!proofRequired?undefined:passwordProof?{password:form.namedItem('current')?.value}:await assertion();
          if(adding) {
            if(!window.PublicKeyCredential?.parseCreationOptionsFromJSON) return notify('unsupported');
            const opts=await remote('register/options',{name,proof});
            const key=await navigator.credentials.create({publicKey:PublicKeyCredential.parseCreationOptionsFromJSON(opts)});
            await remote('register/finish',{challenge:opts.challenge,response:key.toJSON()});
            await refresh();
          } else set(await remote('manage',{action:mode,id:edit.row?.id,name,value,proof}));
          select(null); notify('changed');
        } catch(err) { notify(err.name==='NotAllowedError'?'cancelled':err.message==='limited'?'limited':'errorOp'); }
        finally { lock(false); }
      }
      function secret(label,name) {
        return h('label',null,t(label),h('input',{type:'password',required:true,name,maxLength:128,autoComplete:name==='current'?'current-password':'new-password'}));
      }
      function editor() {
        return h('form',{className:'dn-inset',key:mode+(edit.row?.id||''),method:'post',onSubmit:submit},
          h('strong',null,t(mode),edit.row?' · '+edit.row.name:''),
          (adding || mode==='rename') && h('label',null,t('keyName'),h('input',{name:'label',type:'text',autoComplete:'off',required:true,maxLength:48,defaultValue:edit.row?.name || '',autoFocus:true})),
          setting && secret('newPw','newSecret'),setting && secret('again','repeat'),
          (mode==='remove' || mode==='disablePassword') && h('small',null,t('lockWarning')),
          proofRequired && haveKey && havePw && h('label',{className:'dn-row'},h('input',{type:'checkbox',checked:byPassword,onChange:e=>choose(e.target.checked)}),t('usePw')),
          passwordProof ? secret('currentPw','current') : proofRequired && h('small',null,t('verify')),
          h('div',{className:'dn-row'},h('button',{type:'submit',disabled:busy},t('applyNow')),h('button',{type:'button',disabled:busy,onClick:()=>start(null)},t('cancel'))),
          notice && h('small',{role:'alert',className:'dn-error'},t(notice)));
      }
      if(!ready || !data) return h('section',{className:'dn-card'},heading(t('access'),true),h('small',null,t(data===false || ready===false?'unavailableKey':'loading')),data===false && h('button',{onClick:refresh},t('retry')));
      return h(React.Fragment,null,
        h('section',{className:'dn-card dn-security'},
          h('div',{className:'dn-row dn-spread'},heading(t('access'),true),h('small',null,keys.length,' / 16')),
          h('small',null,t('keyRisk')),
          !url ? h('small',null,t('waitKey')) : !local && h('div',null,h('small',null,t('onSite')),action(url,t('openSite'))),
          keys.map(row=>h('div',{key:row.id,className:'dn-inset'},
            h('strong',null,row.name),h('small',null,row.origin,' · ',t('createdAt'),' ',new Date(row.created).toLocaleDateString()),
            h('small',null,t('lastUse'),' · ',row.lastUsed?new Date(row.lastUsed).toLocaleString():t('never')),
            origin && row.origin!==origin && h('small',{className:'dn-error'},t('mismatch')),
            (local || recovery) && h('div',{className:'dn-row'},button('rename',row),button('remove',row,'dn-danger')),
            edit?.row===row && editor())),
          local && keys.length<16 && (adding?editor():button('addKey',null,'dn-primary')),
          !edit && notice && h('small',{role:'status'},t(notice))),
        h('section',{className:'dn-card'},h('div',{className:'dn-row dn-spread'},heading(t('password')),h('small',null,t(backup?'enabledPw':'disabledPw'))),
          h('small',null,t('pwHelp')),backup && h('small',null,backup.origin,' · ',new Date(backup.updated).toLocaleString()),
          backup?.until>Date.now() && h('small',{className:'dn-error'},t('until'),' ',new Date(backup.until).toLocaleTimeString()),
          backup && origin && !havePw && h('small',{className:'dn-error'},t('mismatch')),
          setting || mode==='disablePassword' ? editor() : h('div',{className:'dn-row'},local && button('setPassword'),backup && (local || recovery) && button('disablePassword',null,'dn-danger'))),
        h(Events,{t,revision:data}));
    }
    return {
      inject: ['slots', 'locale', 'configForms'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(ns, { zh, en }));
        const form = ctx.configForms.get('dsh-remote-passkey');
        const translate = ctx.locale.bind(ns);
        const name = 'settings.section';
        ctx.slots.inject(name, () => ctx.slots.register({
          name, id: 'dsh-remote-passkey', order: 85, label: () => translate('title'), locale: ns,
        }, ({ t }) => h(Page, { ctx, form, t })));
      },
    };
  },
});
