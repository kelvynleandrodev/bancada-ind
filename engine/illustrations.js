/**
 * BANCADA — Pranchas Técnicas SVG (18 Instrumentos Reais do Mercado Livre)
 *
 * Cada item do catálogo recebe uma ilustração vetorial própria de precisão,
 * inspirada em manuais industriais clássicos (Braun / Dieter Rams / catálogos
 * de instrumentação) — eliminando miniaturas repetidas e permitindo identificar
 * cada ferramenta à primeira vista.
 */
(function () {
  const PLATES = {
    'ml-minipa-et2042f': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <g opacity="0.28" stroke="#183637" stroke-width="0.6">
          <line x1="20" y1="176" x2="300" y2="176"/><line x1="20" y1="24" x2="300" y2="24"/>
          <line x1="60" y1="18" x2="60" y2="182"/><line x1="260" y1="18" x2="260" y2="182"/>
        </g>
        <!-- Corpo emborrachado amarelo industrial Minipa -->
        <rect x="113" y="18" width="94" height="164" rx="14" fill="#D99B26" stroke="#0F2425" stroke-width="2"/>
        <rect x="121" y="25" width="78" height="150" rx="8" fill="#1C2829"/>
        <!-- Display LCD -->
        <rect x="129" y="34" width="62" height="34" rx="3" fill="#B9C8B6" stroke="#0F2425" stroke-width="1.2"/>
        <text x="160" y="56" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="700" fill="#0F2425">220.4</text>
        <text x="184" y="43" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="6.5" font-weight="600" fill="#2A443C">V~ RMS</text>
        <!-- Botões de função -->
        <rect x="131" y="75" width="16" height="8" rx="2" fill="#C84B28"/>
        <rect x="152" y="75" width="16" height="8" rx="2" fill="#3B4F50"/>
        <rect x="173" y="75" width="16" height="8" rx="2" fill="#3B4F50"/>
        <!-- Chave seletora rotativa -->
        <circle cx="160" cy="116" r="24" fill="#2A3A3B" stroke="#D99B26" stroke-width="1.5" stroke-dasharray="3 3"/>
        <circle cx="160" cy="116" r="18" fill="#121E1F" stroke="#536869" stroke-width="1.2"/>
        <rect x="157" y="100" width="6" height="32" rx="3" transform="rotate(-28 160 116)" fill="#E9E3D5"/>
        <circle cx="154" cy="105" r="2" fill="#C84B28"/>
        <!-- Bornes de entrada -->
        <circle cx="136" cy="158" r="6" fill="#0B1617" stroke="#C84B28" stroke-width="2"/>
        <circle cx="160" cy="158" r="6" fill="#0B1617" stroke="#6E8283" stroke-width="2"/>
        <circle cx="184" cy="158" r="6" fill="#0B1617" stroke="#C84B28" stroke-width="2"/>
        <!-- Ponteira vermelha lateral -->
        <path d="M226 156 L246 72" stroke="#C84B28" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M246 72 L252 48" stroke="#546668" stroke-width="2" stroke-linecap="round"/>
        <path d="M94 156 L76 76" stroke="#182728" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M76 76 L71 52" stroke="#546668" stroke-width="2" stroke-linecap="round"/>
        <text x="26" y="168" font-family="'JetBrains Mono', monospace" font-size="8" fill="#4A5E5F">6000 CNT</text>
        <text x="294" y="168" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="8" fill="#4A5E5F">CAT III 600V</text>
      </svg>
    `,

    'ml-fluke-117': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Onda VoltAlert no topo -->
        <path d="M148 16 C155 11, 165 11, 172 16" stroke="#C84B28" stroke-width="2" stroke-linecap="round"/>
        <path d="M142 11 C152 4, 168 4, 178 11" stroke="#C84B28" stroke-width="1.4" stroke-linecap="round" opacity="0.55"/>
        <!-- Holster Fluke clássico -->
        <path d="M116 32 C116 24 123 20 132 20 H188 C197 20 204 24 204 32 L201 168 C201 177 194 183 184 183 H136 C126 183 119 177 119 168 Z" fill="#E3A82B" stroke="#0F2425" stroke-width="2"/>
        <rect x="125" y="28" width="70" height="145" rx="6" fill="#232B2C"/>
        <!-- Faixa superior Fluke -->
        <rect x="125" y="28" width="70" height="12" rx="4" fill="#E3A82B"/>
        <text x="132" y="37" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="700" fill="#0F2425">117 TRUE RMS</text>
        <!-- LCD com barra gráfica -->
        <rect x="131" y="45" width="58" height="36" rx="2.5" fill="#C7D3C5" stroke="#0F2425" stroke-width="1"/>
        <text x="184" y="67" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" fill="#0F2425">0.00V</text>
        <text x="135" y="54" font-family="'JetBrains Mono', monospace" font-size="6.5" font-weight="700" fill="#183637">AutoV LoZ</text>
        <rect x="135" y="73" width="44" height="3" fill="#465D56"/>
        <!-- Botão amarelo característico -->
        <rect x="131" y="87" width="12" height="7" rx="1.5" fill="#E3A82B"/>
        <rect x="147" y="87" width="12" height="7" rx="1.5" fill="#445254"/>
        <rect x="163" y="87" width="12" height="7" rx="1.5" fill="#445254"/>
        <rect x="179" y="87" width="10" height="7" rx="1.5" fill="#445254"/>
        <!-- Seletor central -->
        <circle cx="160" cy="123" r="19" fill="#151D1E" stroke="#627274" stroke-width="1.2"/>
        <polygon points="160,106 165,123 160,140 155,123" transform="rotate(24 160 123)" fill="#D8D2C4"/>
        <!-- Bornes -->
        <circle cx="139" cy="158" r="5.5" fill="#0C1415" stroke="#C84B28" stroke-width="2"/>
        <circle cx="160" cy="158" r="5.5" fill="#0C1415" stroke="#7A898B" stroke-width="2"/>
        <circle cx="181" cy="158" r="5.5" fill="#0C1415" stroke="#C84B28" stroke-width="2"/>
        <!-- Callout técnico -->
        <line x1="205" y1="58" x2="246" y2="58" stroke="#0F2425" stroke-width="1" stroke-dasharray="2 2"/>
        <text x="250" y="56" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="600" fill="#0F2425">LoZ</text>
        <text x="250" y="66" font-family="'JetBrains Mono', monospace" font-size="7" fill="#4A5E5F">ANTI-FANTASMA</text>
        <line x1="114" y1="62" x2="78" y2="62" stroke="#C84B28" stroke-width="1" stroke-dasharray="2 2"/>
        <text x="20" y="65" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="600" fill="#C84B28">VOLTALERT</text>
      </svg>
    `,

    'ml-fluke-302plus': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Cabo trifásico passando pela garra -->
        <path d="M56 56 H264" stroke="#183637" stroke-width="7" stroke-linecap="round"/>
        <path d="M56 56 H264" stroke="#4D6C6E" stroke-width="2" stroke-dasharray="8 6"/>
        <!-- Garra amperimétrica vermelha/preta -->
        <path d="M138 84 C122 72 122 26 154 22 C158 21.5 162 21.5 166 22 C198 26 198 72 182 84" stroke="#C84B28" stroke-width="12" stroke-linecap="round"/>
        <path d="M144 82 C133 70 133 34 160 31 C187 34 187 70 176 82" stroke="#182223" stroke-width="4" stroke-linecap="round"/>
        <line x1="160" y1="16" x2="160" y2="32" stroke="#0F2425" stroke-width="2"/>
        <!-- Gatilho lateral -->
        <path d="M127 96 L112 104 L115 126 L130 122 Z" fill="#C84B28" stroke="#0F2425" stroke-width="1.5"/>
        <!-- Corpo do alicate -->
        <rect x="130" y="82" width="60" height="100" rx="10" fill="#E3A82B" stroke="#0F2425" stroke-width="2"/>
        <rect x="136" y="89" width="48" height="86" rx="5" fill="#1F292A"/>
        <!-- Dial superior -->
        <circle cx="160" cy="112" r="14" fill="#121A1B" stroke="#6B7A7C" stroke-width="1.2"/>
        <rect x="157.5" y="100" width="5" height="24" rx="2" transform="rotate(-35 160 112)" fill="#E3A82B"/>
        <!-- Display LCD -->
        <rect x="140" y="133" width="40" height="24" rx="2" fill="#C2CFC1"/>
        <text x="177" y="149" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#0F2425">142.8</text>
        <text x="177" y="155" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="5.5" fill="#183637">A AC</text>
        <!-- Bornes inferiores -->
        <circle cx="149" cy="166" r="4" fill="#0B1314" stroke="#7A898B" stroke-width="1.6"/>
        <circle cx="171" cy="166" r="4" fill="#0B1314" stroke="#C84B28" stroke-width="1.6"/>
        <text x="26" y="75" font-family="'JetBrains Mono', monospace" font-size="8" fill="#4A5E5F">CONDUTOR 400A</text>
        <text x="294" y="168" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="8" fill="#4A5E5F">GARRA 30 MM</text>
      </svg>
    `,

    'ml-fluke-1507': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Símbolo de alta tensão de ensaio -->
        <rect x="24" y="54" width="62" height="22" rx="2" fill="#C84B28"/>
        <text x="55" y="68" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="9" font-weight="700" fill="#FAF8F3">1000V DC</text>
        <text x="24" y="90" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#4A5E5F">PI / DAR AUTO</text>
        <text x="24" y="102" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#4A5E5F">CAT IV 600V</text>
        <!-- Corpo robusto Megômetro -->
        <rect x="114" y="18" width="96" height="164" rx="12" fill="#E3A82B" stroke="#0F2425" stroke-width="2"/>
        <rect x="122" y="27" width="80" height="146" rx="7" fill="#1D2627"/>
        <!-- Display largo de isolação -->
        <rect x="129" y="35" width="66" height="44" rx="3" fill="#C4D3C3" stroke="#0F2425" stroke-width="1.2"/>
        <text x="190" y="59" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" fill="#0F2425">&gt;2.0GΩ</text>
        <text x="133" y="45" font-family="'JetBrains Mono', monospace" font-size="6.5" font-weight="700" fill="#C84B28">TEST 1000V</text>
        <text x="133" y="74" font-family="'JetBrains Mono', monospace" font-size="6.5" fill="#183637">PI: 2.4  DAR: 1.6</text>
        <!-- Botão TEST destaque -->
        <rect x="131" y="87" width="28" height="12" rx="3" fill="#C84B28" stroke="#FAF8F3" stroke-width="0.8"/>
        <text x="145" y="95.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="6.5" font-weight="700" fill="#FAF8F3">TEST</text>
        <rect x="165" y="87" width="28" height="12" rx="3" fill="#3B494B"/>
        <text x="179" y="95.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="6.5" fill="#D5D0C3">LOCK</text>
        <!-- Seletor de faixas 50V..1000V -->
        <circle cx="162" cy="128" r="19" fill="#11191A" stroke="#E3A82B" stroke-width="1.2"/>
        <rect x="159" y="112" width="6" height="32" rx="2.5" transform="rotate(42 162 128)" fill="#E9E3D5"/>
        <!-- Sonda remota conectada à direita -->
        <path d="M210 156 C248 156 248 122 258 92" stroke="#182627" stroke-width="3" fill="none"/>
        <rect x="252" y="54" width="12" height="40" rx="4" fill="#E3A82B" stroke="#0F2425" stroke-width="1.5"/>
        <circle cx="258" cy="68" r="3" fill="#C84B28"/>
        <line x1="258" y1="54" x2="258" y2="34" stroke="#536566" stroke-width="2"/>
        <text x="270" y="72" font-family="'JetBrains Mono', monospace" font-size="7" fill="#4A5E5F">SONDA</text>
        <text x="270" y="82" font-family="'JetBrains Mono', monospace" font-size="7" fill="#4A5E5F">REMOTA</text>
      </svg>
    `,

    'ml-tramontina-nr10': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- 6 chaves isoladas IEC 60900 alinhadas em gradiente de comprimento -->
        ${[0, 1, 2, 3, 4, 5].map((i) => {
          const x = 58 + i * 40;
          const tipY = 26 + (5 - i) * 7;
          const handleY = 114;
          return `
            <line x1="${x}" y1="${tipY}" x2="${x}" y2="${tipY + 12}" stroke="#4E5F61" stroke-width="3.5" stroke-linecap="round"/>
            <line x1="${x}" y1="${tipY + 12}" x2="${x}" y2="${handleY}" stroke="#C84B28" stroke-width="5.5"/>
            <rect x="${x - 6}" y="${handleY - 5}" width="12" height="7" rx="2" fill="#E3A82B" stroke="#0F2425" stroke-width="1.2"/>
            <rect x="${x - 9}" y="${handleY + 2}" width="18" height="58" rx="7" fill="#C84B28" stroke="#0F2425" stroke-width="1.6"/>
            <rect x="${x - 5}" y="${handleY + 12}" width="10" height="36" rx="3" fill="#E3A82B"/>
            <circle cx="${x}" cy="${handleY + 52}" r="2.2" fill="#0F2425"/>
          `;
        }).join('')}
        <line x1="34" y1="184" x2="286" y2="184" stroke="#0F2425" stroke-width="1" opacity="0.25"/>
        <text x="34" y="194" font-family="'JetBrains Mono', monospace" font-size="8" font-weight="600" fill="#C84B28">IEC 60900 · 1000V CA</text>
        <text x="286" y="194" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="8" fill="#4A5E5F">6 PEÇAS · NR-10</text>
      </svg>
    `,

    'ml-tramontina-torq-200': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Cota dimensional superior -->
        <line x1="36" y1="54" x2="284" y2="54" stroke="#4A5E5F" stroke-width="1" stroke-dasharray="3 3"/>
        <line x1="36" y1="48" x2="36" y2="60" stroke="#4A5E5F" stroke-width="1.2"/>
        <line x1="284" y1="48" x2="284" y2="60" stroke="#4A5E5F" stroke-width="1.2"/>
        <text x="160" y="48" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="8.5" font-weight="600" fill="#0F2425">20 — 200 N·m · ENCAIXE 1/2"</text>
        <!-- Cabeça catraca forjada -->
        <circle cx="58" cy="108" r="22" fill="#8D9B9D" stroke="#0F2425" stroke-width="2"/>
        <circle cx="58" cy="108" r="10" fill="#1E2C2D" stroke="#0F2425" stroke-width="1.5"/>
        <rect x="53" y="103" width="10" height="10" rx="1.5" fill="#D5D0C3"/>
        <!-- Haste tubular cromo-vanádio -->
        <rect x="78" y="99" width="126" height="18" fill="#B4BFC1" stroke="#0F2425" stroke-width="1.8"/>
        <line x1="82" y1="104" x2="200" y2="104" stroke="#FAF8F3" stroke-width="2" opacity="0.65"/>
        <!-- Janela da escala micrométrica -->
        <rect x="148" y="102" width="46" height="12" rx="1.5" fill="#162425"/>
        <text x="171" y="111" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="8" font-weight="700" fill="#E3A82B">120 Nm</text>
        <!-- Empunhadura recartilhada -->
        <rect x="204" y="95" width="76" height="26" rx="5" fill="#1C292A" stroke="#0F2425" stroke-width="2"/>
        <g stroke="#4E6264" stroke-width="1.2">
          <line x1="214" y1="97" x2="226" y2="119"/><line x1="224" y1="97" x2="236" y2="119"/>
          <line x1="234" y1="97" x2="246" y2="119"/><line x1="244" y1="97" x2="256" y2="119"/>
          <line x1="254" y1="97" x2="266" y2="119"/>
        </g>
        <!-- Trava vermelha de fim de curso -->
        <rect x="278" y="99" width="10" height="18" rx="3" fill="#C84B28" stroke="#0F2425" stroke-width="1.5"/>
        <!-- Seta de estalo -->
        <path d="M58 142 C48 156 76 164 88 150" stroke="#C84B28" stroke-width="1.8" stroke-dasharray="3 2"/>
        <text x="96" y="156" font-family="'JetBrains Mono', monospace" font-size="8" font-weight="600" fill="#C84B28">ESTALO ±4% ISO 6789</text>
      </svg>
    `,

    'ml-dewalt-dcf896': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Bigorna 1/2" frontal -->
        <rect x="64" y="66" width="22" height="16" rx="2" fill="#2A3435" stroke="#0F2425" stroke-width="1.8"/>
        <rect x="52" y="70" width="12" height="8" rx="1" fill="#7D8C8E" stroke="#0F2425" stroke-width="1.5"/>
        <!-- Nariz de alumínio -->
        <path d="M86 58 H128 V90 H86 L80 82 V66 Z" fill="#95A2A4" stroke="#0F2425" stroke-width="2"/>
        <!-- Corpo motor Brushless amarelo/preto -->
        <path d="M128 52 H214 C224 52 230 59 230 70 V82 C230 92 222 98 212 98 H128 Z" fill="#E3A82B" stroke="#0F2425" stroke-width="2"/>
        <rect x="148" y="62" width="54" height="14" rx="2" fill="#182223"/>
        <text x="175" y="72" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="700" fill="#E3A82B">BRUSHLESS</text>
        <!-- Empunhadura -->
        <path d="M158 98 H188 L198 148 H164 Z" fill="#1C2627" stroke="#0F2425" stroke-width="2"/>
        <rect x="150" y="102" width="10" height="16" rx="2" fill="#C84B28"/>
        <!-- Bateria 20V MAX XR -->
        <rect x="144" y="148" width="84" height="32" rx="4" fill="#1C2627" stroke="#0F2425" stroke-width="2"/>
        <rect x="152" y="156" width="68" height="14" rx="2" fill="#E3A82B"/>
        <text x="186" y="166" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="8" font-weight="700" fill="#0F2425">20V MAX · 5Ah</text>
        <!-- Linhas de torque -->
        <path d="M40 60 A20 20 0 0 0 40 88" stroke="#C84B28" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M32 54 A28 28 0 0 0 32 94" stroke="#C84B28" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>
        <text x="24" y="176" font-family="'JetBrains Mono', monospace" font-size="8" fill="#4A5E5F">IMPACTO 1/2" SEM FIO</text>
      </svg>
    `,

    'ml-mitutoyo-paquimetro': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Bicos fixos (esquerda) -->
        <path d="M46 42 L56 42 L56 88 L46 88 Z" fill="#A9B5B7" stroke="#0F2425" stroke-width="1.6"/>
        <path d="M46 106 L58 106 L58 154 L46 138 Z" fill="#A9B5B7" stroke="#0F2425" stroke-width="1.6"/>
        <!-- Régua graduada em aço inox -->
        <rect x="46" y="88" width="236" height="18" fill="#C4CED0" stroke="#0F2425" stroke-width="1.8"/>
        <g stroke="#182C2D" stroke-width="1">
          ${Array.from({ length: 28 }, (_, i) => {
            const x = 62 + i * 7.5;
            const h = i % 5 === 0 ? 9 : 5;
            return `<line x1="${x}" y1="88" x2="${x}" y2="${88 + h}"/>`;
          }).join('')}
        </g>
        <!-- Cursor móvel + bicos móveis -->
        <path d="M104 42 L114 42 L114 88 L104 88 Z" fill="#94A2A4" stroke="#0F2425" stroke-width="1.6"/>
        <path d="M104 106 L116 106 L116 138 L104 154 Z" fill="#94A2A4" stroke="#0F2425" stroke-width="1.6"/>
        <!-- Módulo LCD digital Mitutoyo -->
        <rect x="100" y="76" width="98" height="44" rx="5" fill="#182425" stroke="#0F2425" stroke-width="2"/>
        <rect x="108" y="83" width="82" height="22" rx="2" fill="#C5D3C4"/>
        <text x="184" y="99" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" fill="#0F2425">42.08</text>
        <text x="112" y="91" font-family="'JetBrains Mono', monospace" font-size="5.5" fill="#183637">mm ABS</text>
        <!-- Botões ZERO / ORIGIN -->
        <circle cx="122" cy="113" r="3" fill="#E3A82B"/>
        <circle cx="142" cy="113" r="3" fill="#C84B28"/>
        <circle cx="162" cy="113" r="3" fill="#5D7173"/>
        <!-- Cota medida entre os bicos -->
        <line x1="58" y1="146" x2="104" y2="146" stroke="#C84B28" stroke-width="1.5"/>
        <text x="81" y="164" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="8" font-weight="700" fill="#C84B28">42.08 mm</text>
        <text x="282" y="164" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="8" fill="#4A5E5F">RES. 0,01 MM · INOX</text>
      </svg>
    `,

    'ml-gedore-red-100': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Maleta rígida aberta -->
        <rect x="34" y="26" width="252" height="148" rx="8" fill="#1C2425" stroke="#0F2425" stroke-width="2"/>
        <rect x="42" y="34" width="236" height="132" rx="4" fill="#2A3436"/>
        <!-- Faixa vermelha Gedore Red -->
        <rect x="42" y="34" width="236" height="10" fill="#C84B28"/>
        <text x="50" y="42" font-family="'JetBrains Mono', monospace" font-size="6.5" font-weight="700" fill="#FAF8F3">GEDORE RED · 100 PEÇAS</text>
        <!-- Fileira de soquetes métricos -->
        ${Array.from({ length: 10 }, (_, i) => {
          const x = 52 + i * 21;
          const h = 14 + (i % 4) * 3;
          return `<rect x="${x}" y="54" width="13" height="${h}" rx="2" fill="#B5C0C2" stroke="#0F2425" stroke-width="1"/>`;
        }).join('')}
        <!-- Catraca reversível 1/2" -->
        <circle cx="72" cy="108" r="11" fill="#A4B1B3" stroke="#0F2425" stroke-width="1.5"/>
        <rect x="82" y="103" width="76" height="10" fill="#B5C0C2" stroke="#0F2425" stroke-width="1.4"/>
        <rect x="148" y="100" width="46" height="16" rx="4" fill="#C84B28" stroke="#0F2425" stroke-width="1.5"/>
        <!-- Segunda catraca / extensão -->
        <rect x="60" y="132" width="134" height="8" rx="2" fill="#95A4A6" stroke="#0F2425" stroke-width="1.2"/>
        <rect x="60" y="148" width="96" height="8" rx="2" fill="#95A4A6" stroke="#0F2425" stroke-width="1.2"/>
        <!-- Bloco de bits à direita -->
        <rect x="210" y="96" width="58" height="60" rx="3" fill="#182122" stroke="#4D6062" stroke-width="1"/>
        ${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `
          <rect x="${218 + c * 11.5}" y="${104 + r * 16}" width="7" height="11" rx="1" fill="#D5D0C3"/>
        `).join('')).join('')}
      </svg>
    `,

    'ml-unit-uti260b': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <defs>
          <radialGradient id="hotspot-ir" cx="56%" cy="46%" r="48%">
            <stop offset="0%" stop-color="#FFF4B8"/>
            <stop offset="32%" stop-color="#F29F24"/>
            <stop offset="68%" stop-color="#C84B28"/>
            <stop offset="100%" stop-color="#1A2C46"/>
          </radialGradient>
        </defs>
        <!-- Corpo câmera térmica -->
        <rect x="108" y="20" width="104" height="118" rx="10" fill="#232B2C" stroke="#0F2425" stroke-width="2"/>
        <rect x="108" y="20" width="104" height="16" rx="8" fill="#C84B28"/>
        <!-- Cabo tipo pistola -->
        <path d="M142 138 H178 L184 182 H136 Z" fill="#1B2324" stroke="#0F2425" stroke-width="2"/>
        <rect x="150" y="145" width="20" height="30" rx="3" fill="#C84B28"/>
        <!-- Tela termográfica Ironbow 256x192 -->
        <rect x="118" y="42" width="84" height="62" rx="3" fill="url(#hotspot-ir)" stroke="#0F2425" stroke-width="1.5"/>
        <!-- Mira central + ponto quente -->
        <line x1="158" y1="64" x2="158" y2="78" stroke="#FAF8F3" stroke-width="1.2"/>
        <line x1="151" y1="71" x2="165" y2="71" stroke="#FAF8F3" stroke-width="1.2"/>
        <circle cx="158" cy="71" r="8" stroke="#FAF8F3" stroke-width="1" stroke-dasharray="2 2"/>
        <rect x="121" y="45" width="38" height="12" rx="1.5" fill="rgba(12,31,32,0.75)"/>
        <text x="124" y="53.5" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="700" fill="#FFF4B8">86.4°C</text>
        <!-- Barra de escala térmica lateral -->
        <rect x="194" y="46" width="5" height="54" fill="url(#hotspot-ir)"/>
        <!-- Botões direcionais -->
        <circle cx="160" cy="120" r="10" fill="#131B1C" stroke="#5B6E70" stroke-width="1.2"/>
        <circle cx="160" cy="120" r="3.5" fill="#C84B28"/>
        <text x="24" y="58" font-family="'JetBrains Mono', monospace" font-size="8" font-weight="600" fill="#0F2425">256 × 192 PX</text>
        <text x="24" y="70" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#4A5E5F">-20°C A 550°C</text>
        <text x="296" y="176" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="8" fill="#4A5E5F">IP65 · FUSÃO IR</text>
      </svg>
    `,

    'ml-fluke-62max': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Feixe laser infravermelho apontando para mancal -->
        <line x1="184" y1="68" x2="262" y2="68" stroke="#C84B28" stroke-width="1.6" stroke-dasharray="5 3"/>
        <circle cx="268" cy="68" r="18" stroke="#183637" stroke-width="2" fill="#D9D2C4"/>
        <circle cx="268" cy="68" r="7" fill="#4A5E5F"/>
        <circle cx="268" cy="68" r="3" fill="#C84B28"/>
        <text x="268" y="100" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="700" fill="#C84B28">71.2°C</text>
        <!-- Corpo pirômetro Fluke 62 MAX -->
        <path d="M84 48 H178 C184 48 188 53 188 60 V80 C188 86 182 92 174 92 H134 L120 166 H88 L96 92 H84 C78 92 74 86 74 80 V58 C74 52 78 48 84 48 Z" fill="#E3A82B" stroke="#0F2425" stroke-width="2"/>
        <!-- Empunhadura emborrachada preta -->
        <path d="M98 96 H128 L116 160 H92 Z" fill="#1F2829"/>
        <!-- Gatilho -->
        <path d="M132 94 L144 94 L140 116 L128 112 Z" fill="#C84B28" stroke="#0F2425" stroke-width="1.4"/>
        <!-- Tela traseira -->
        <rect x="82" y="55" width="44" height="28" rx="3" fill="#C4D3C3" stroke="#0F2425" stroke-width="1.2"/>
        <text x="122" y="74" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#0F2425">71.2</text>
        <text x="24" y="182" font-family="'JetBrains Mono', monospace" font-size="8" fill="#4A5E5F">ÓPTICA 10:1 · QUEDA 3M</text>
        <text x="296" y="182" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="8" fill="#4A5E5F">IP54</text>
      </svg>
    `,

    'ml-minipa-mva400': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Espectro de vibração ao fundo -->
        <path d="M24 148 L48 148 L56 128 L64 162 L72 136 L80 152 L96 148" stroke="#C84B28" stroke-width="1.8" fill="none"/>
        <!-- Unidade portátil MVA-400 -->
        <rect x="108" y="24" width="84" height="152" rx="10" fill="#232D2E" stroke="#0F2425" stroke-width="2"/>
        <rect x="116" y="34" width="68" height="46" rx="3" fill="#C2CFC1" stroke="#0F2425" stroke-width="1.2"/>
        <text x="178" y="61" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="700" fill="#0F2425">2.84</text>
        <text x="120" y="44" font-family="'JetBrains Mono', monospace" font-size="6.5" font-weight="700" fill="#183637">VEL RMS</text>
        <text x="178" y="74" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="6.5" fill="#183637">mm/s</text>
        <!-- Teclado de membrana -->
        <rect x="122" y="94" width="24" height="12" rx="2" fill="#E3A82B"/>
        <rect x="154" y="94" width="24" height="12" rx="2" fill="#C84B28"/>
        <rect x="122" y="114" width="24" height="12" rx="2" fill="#3C4E50"/>
        <rect x="154" y="114" width="24" height="12" rx="2" fill="#3C4E50"/>
        <circle cx="150" cy="148" r="10" fill="#131B1C" stroke="#E3A82B" stroke-width="1.5"/>
        <!-- Cabo espiral + acelerômetro magnético -->
        <path d="M192 48 C222 48 220 76 238 88 C254 98 250 122 254 134" stroke="#182627" stroke-width="2.6" fill="none"/>
        <rect x="242" y="134" width="24" height="28" rx="3" fill="#95A4A6" stroke="#0F2425" stroke-width="1.8"/>
        <rect x="238" y="162" width="32" height="8" rx="1" fill="#1C2829"/>
        <text x="254" y="184" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#4A5E5F">SENSOR PIEZO</text>
      </svg>
    `,

    'ml-rigol-ds1104z': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Gabinete osciloscópio Rigol -->
        <rect x="26" y="28" width="268" height="144" rx="8" fill="#D5D0C3" stroke="#0F2425" stroke-width="2"/>
        <rect x="34" y="36" width="166" height="110" rx="4" fill="#0F2021" stroke="#0F2425" stroke-width="1.6"/>
        <!-- Graticulado interno da tela -->
        <g stroke="#264345" stroke-width="0.7">
          <line x1="34" y1="63" x2="200" y2="63"/><line x1="34" y1="91" x2="200" y2="91"/><line x1="34" y1="119" x2="200" y2="119"/>
          <line x1="75" y1="36" x2="75" y2="146"/><line x1="117" y1="36" x2="117" y2="146"/><line x1="158" y1="36" x2="158" y2="146"/>
        </g>
        <!-- CH1: onda quadrada PWM amarela -->
        <path d="M38 78 H54 V54 H72 V78 H88 V54 H110 V78 H128 V54 H146 V78 H168 V54 H188 V78 H196" stroke="#E3A82B" stroke-width="2"/>
        <!-- CH2: senoide limpa ciano -->
        <path d="M38 118 Q58 92 78 118 T118 118 T158 118 T196 118" stroke="#53B8B2" stroke-width="2" fill="none"/>
        <text x="42" y="48" font-family="'JetBrains Mono', monospace" font-size="7" fill="#E3A82B">CH1 100MHz</text>
        <text x="192" y="48" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="7" fill="#53B8B2">1 GSa/s</text>
        <!-- Painel de botões e encoders à direita -->
        <circle cx="226" cy="58" r="10" fill="#232D2E" stroke="#0F2425" stroke-width="1.5"/>
        <circle cx="266" cy="58" r="10" fill="#232D2E" stroke="#0F2425" stroke-width="1.5"/>
        <circle cx="226" cy="96" r="8" fill="#E3A82B" stroke="#0F2425" stroke-width="1.4"/>
        <circle cx="250" cy="96" r="8" fill="#53B8B2" stroke="#0F2425" stroke-width="1.4"/>
        <circle cx="274" cy="96" r="8" fill="#C84B28" stroke="#0F2425" stroke-width="1.4"/>
        <!-- 4 conectores BNC inferiores -->
        ${[0, 1, 2, 3].map((i) => `
          <circle cx="${214 + i * 21}" cy="138" r="6.5" fill="#95A4A6" stroke="#0F2425" stroke-width="1.5"/>
          <circle cx="${214 + i * 21}" cy="138" r="2.2" fill="#0F2425"/>
        `).join('')}
        <text x="36" y="162" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="600" fill="#0F2425">DS1104Z PLUS · 4 CANAIS</text>
      </svg>
    `,

    'ml-hikari-hk939': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Base da estação SMD -->
        <rect x="46" y="42" width="142" height="122" rx="8" fill="#1E2829" stroke="#0F2425" stroke-width="2"/>
        <!-- Visor LED de temperatura -->
        <rect x="60" y="56" width="114" height="34" rx="3" fill="#0C1415" stroke="#3D5153" stroke-width="1.2"/>
        <text x="117" y="79" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="18" font-weight="700" fill="#E35D36">380°C</text>
        <!-- Knobs de vazão e temperatura -->
        <circle cx="86" cy="126" r="16" fill="#2E3D3F" stroke="#E3A82B" stroke-width="1.5"/>
        <line x1="86" y1="126" x2="96" y2="116" stroke="#FAF8F3" stroke-width="2" stroke-linecap="round"/>
        <circle cx="148" cy="126" r="16" fill="#2E3D3F" stroke="#C84B28" stroke-width="1.5"/>
        <line x1="148" y1="126" x2="158" y2="118" stroke="#FAF8F3" stroke-width="2" stroke-linecap="round"/>
        <text x="86" y="154" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="6.5" fill="#9BB0B1">AR</text>
        <text x="148" y="154" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="6.5" fill="#9BB0B1">TEMP</text>
        <!-- Mangueira + soprador SMD no suporte -->
        <path d="M188 134 C224 134 218 164 244 152" stroke="#182223" stroke-width="6" stroke-linecap="round"/>
        <rect x="234" y="42" width="24" height="96" rx="10" fill="#243133" stroke="#0F2425" stroke-width="2"/>
        <rect x="240" y="18" width="12" height="24" rx="2" fill="#9EA9AB" stroke="#0F2425" stroke-width="1.6"/>
        <!-- Fluxo de ar quente -->
        <path d="M242 14 Q246 8 242 4 M250 14 Q254 8 250 4" stroke="#C84B28" stroke-width="1.5" stroke-linecap="round"/>
        <text x="276" y="96" font-family="'JetBrains Mono', monospace" font-size="7" fill="#4A5E5F">ESD</text>
        <text x="276" y="106" font-family="'JetBrains Mono', monospace" font-size="7" fill="#4A5E5F">SAFE</text>
      </svg>
    `,

    'ml-minipa-mps3005b': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Chassi da fonte assimétrica -->
        <rect x="44" y="30" width="232" height="140" rx="7" fill="#D4CFC2" stroke="#0F2425" stroke-width="2"/>
        <!-- Duplo display 4 dígitos (Tensão + Corrente) -->
        <rect x="58" y="44" width="96" height="36" rx="3" fill="#0D1819" stroke="#0F2425" stroke-width="1.5"/>
        <text x="148" y="69" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="16" font-weight="700" fill="#E3A82B">24.00V</text>
        <rect x="166" y="44" width="96" height="36" rx="3" fill="#0D1819" stroke="#0F2425" stroke-width="1.5"/>
        <text x="256" y="69" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="16" font-weight="700" fill="#E05C36">1.450A</text>
        <!-- Indicadores CV / CC -->
        <circle cx="68" cy="94" r="3.5" fill="#49A87D"/>
        <text x="76" y="97" font-family="'JetBrains Mono', monospace" font-size="7" font-weight="700" fill="#0F2425">CV</text>
        <circle cx="176" cy="94" r="3.5" fill="#C84B28"/>
        <text x="184" y="97" font-family="'JetBrains Mono', monospace" font-size="7" font-weight="700" fill="#0F2425">CC LIMIT</text>
        <!-- Potenciômetros -->
        <circle cx="88" cy="130" r="14" fill="#1F2A2B" stroke="#0F2425" stroke-width="1.6"/>
        <circle cx="130" cy="130" r="14" fill="#1F2A2B" stroke="#0F2425" stroke-width="1.6"/>
        <!-- Bornes banana (-, GND, +) -->
        <circle cx="192" cy="136" r="9" fill="#1B2324" stroke="#0F2425" stroke-width="2"/>
        <circle cx="220" cy="136" r="9" fill="#49A87D" stroke="#0F2425" stroke-width="2"/>
        <circle cx="248" cy="136" r="9" fill="#C84B28" stroke="#0F2425" stroke-width="2"/>
        <text x="192" y="158" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="7" fill="#0F2425">-</text>
        <text x="220" y="158" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="7" fill="#0F2425">GND</text>
        <text x="248" y="158" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="7" fill="#C84B28">+</text>
      </svg>
    `,

    'ml-fluke-linkiq': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Cabo RJ45 industrial conectado ao topo -->
        <path d="M160 8 V28" stroke="#C84B28" stroke-width="5"/>
        <rect x="152" y="18" width="16" height="12" rx="2" fill="#232D2E"/>
        <!-- Corpo Fluke Networks LinkIQ -->
        <rect x="96" y="28" width="128" height="154" rx="14" fill="#E3A82B" stroke="#0F2425" stroke-width="2"/>
        <rect x="105" y="37" width="110" height="136" rx="8" fill="#1C2627"/>
        <!-- Tela touch diagnóstica de rede 10G -->
        <rect x="113" y="45" width="94" height="84" rx="4" fill="#0E1D1E" stroke="#3B5556" stroke-width="1"/>
        <rect x="119" y="51" width="82" height="16" rx="2" fill="#2E7D5E"/>
        <text x="160" y="62" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="8" font-weight="700" fill="#FAF8F3">PASS · 10G BASE-T</text>
        <!-- Wiremap 4 pares -->
        ${[0, 1, 2, 3].map((p) => `
          <line x1="124" y1="${78 + p * 11}" x2="196" y2="${78 + p * 11}" stroke="${p === 2 ? '#E3A82B' : '#6CC2B9'}" stroke-width="2"/>
          <circle cx="124" cy="${78 + p * 11}" r="2.2" fill="#FAF8F3"/>
          <circle cx="196" cy="${78 + p * 11}" r="2.2" fill="#FAF8F3"/>
        `).join('')}
        <text x="160" y="123" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="7" fill="#D4CFC2">48.2m · PoE 90W</text>
        <!-- Botão AUTOTEST -->
        <rect x="128" y="140" width="64" height="20" rx="10" fill="#2E7D5E" stroke="#FAF8F3" stroke-width="1"/>
        <text x="160" y="153" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="700" fill="#FAF8F3">AUTOTEST</text>
      </svg>
    `,

    'ml-fluke-2052': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Conduto energizado rastreado no fundo -->
        <path d="M24 96 H296" stroke="#183637" stroke-width="4" stroke-dasharray="6 4"/>
        <!-- Transmissor (esquerda) -->
        <rect x="52" y="42" width="72" height="114" rx="9" fill="#E3A82B" stroke="#0F2425" stroke-width="2"/>
        <rect x="60" y="50" width="56" height="98" rx="5" fill="#1E2829"/>
        <rect x="66" y="58" width="44" height="24" rx="2" fill="#C4D3C3"/>
        <text x="88" y="73" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="700" fill="#0F2425">TX LIVE</text>
        <circle cx="88" cy="112" r="10" fill="#C84B28"/>
        <text x="88" y="174" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#4A5E5F">TRANSMISSOR</text>
        <!-- Ondas de rastreamento -->
        <path d="M140 82 Q158 70 176 82" stroke="#C84B28" stroke-width="1.8" fill="none"/>
        <path d="M146 92 Q158 84 170 92" stroke="#C84B28" stroke-width="1.5" fill="none"/>
        <!-- Receptor Smart Sensor (direita) -->
        <path d="M210 30 L226 30 L236 62 V154 C236 160 230 166 222 166 H214 C206 166 200 160 200 154 V62 Z" fill="#E3A82B" stroke="#0F2425" stroke-width="2"/>
        <rect x="206" y="64" width="24" height="54" rx="3" fill="#121E1F"/>
        <!-- Barra de intensidade do sinal -->
        <rect x="210" y="72" width="16" height="5" fill="#C84B28"/>
        <rect x="210" y="81" width="16" height="5" fill="#E3A82B"/>
        <rect x="210" y="90" width="16" height="5" fill="#53B8B2"/>
        <rect x="210" y="99" width="16" height="5" fill="#53B8B2"/>
        <text x="218" y="182" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#4A5E5F">RECEPTOR CAT IV</text>
      </svg>
    `,

    'ml-tramontina-torq-50': () => `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#ECE6D8"/>
        <!-- Borne de painel CLP ao fundo -->
        <rect x="34" y="138" width="54" height="32" rx="3" fill="#233638" stroke="#0F2425" stroke-width="1.5"/>
        <circle cx="48" cy="154" r="5" fill="#E3A82B"/>
        <circle cx="61" cy="154" r="5" fill="#E3A82B"/>
        <circle cx="74" cy="154" r="5" fill="#E3A82B"/>
        <text x="98" y="157" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#4A5E5F">BORNE CLP / PAINEL</text>
        <!-- Torquímetro compacto 3/8" (5-50 Nm) -->
        <circle cx="68" cy="86" r="16" fill="#98A6A8" stroke="#0F2425" stroke-width="2"/>
        <rect x="64" y="82" width="8" height="8" rx="1" fill="#1C2829"/>
        <rect x="82" y="79" width="116" height="14" fill="#BCC6C8" stroke="#0F2425" stroke-width="1.8"/>
        <rect x="136" y="81.5" width="42" height="9" rx="1.5" fill="#142324"/>
        <text x="157" y="88.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="7" font-weight="700" fill="#E3A82B">25 Nm</text>
        <rect x="198" y="75" width="66" height="22" rx="5" fill="#1F2C2D" stroke="#0F2425" stroke-width="2"/>
        <rect x="262" y="78" width="10" height="16" rx="2.5" fill="#C84B28" stroke="#0F2425" stroke-width="1.4"/>
        <text x="160" y="46" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="8.5" font-weight="600" fill="#0F2425">5 — 50 N·m · ENCAIXE 3/8"</text>
      </svg>
    `
  };

  window.getBancadaIllustration = function (itemId) {
    if (PLATES[itemId]) return PLATES[itemId]();
    return PLATES['ml-minipa-et2042f']();
  };
})();
