(function () {
  'use strict';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function brl(v) {
    return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function drawClt(svg, d) {
    var W = 520, H = 166;
    var barX = 16, barW = W - 32;
    var total = Math.max(d.total, 0.01);
    var colors = ['#38BDF8', '#0284C7', '#0369A1', '#0F766E'];
    var labels = ['7,5%', '9%', '12%', '14%'];

    var parts = [
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="14" fill="var(--ct-surface-2, #F4F5F7)"/>',
      '<text x="16" y="24" font-size="12" font-weight="600" fill="var(--ct-fg, #181A1F)">Contribuição progressiva por faixa (total ' + esc(brl(d.total)) + ')</text>',
      '<rect x="' + barX + '" y="36" width="' + barW + '" height="28" rx="7" fill="var(--ct-border, #E2E5EC)"/>'
    ];

    var curX = barX;
    for (var i = 0; i < d.faixas.length; i++) {
      var v = d.faixas[i];
      if (v <= 0.005) continue;
      var w = Math.max(4, Math.round((v / total) * barW));
      if (curX + w > barX + barW) w = (barX + barW) - curX;
      parts.push('<rect x="' + curX + '" y="36" width="' + w + '" height="28" rx="4" fill="' + colors[i] + '"/>');
      curX += w;
    }

    var legX = [16, 144, 272, 396];
    for (var j = 0; j < 4; j++) {
      parts.push('<circle cx="' + (legX[j] + 5) + '" cy="84" r="5" fill="' + colors[j] + '"/>');
      parts.push('<text x="' + (legX[j] + 15) + '" y="88" font-size="11" fill="var(--ct-fg, #181A1F)">' + labels[j] + ': ' + esc(brl(d.faixas[j])) + '</text>');
    }

    var pctTeto = Math.min(1, d.total / d.tetoInss);
    var wTeto = Math.max(8, Math.round(pctTeto * barW));
    parts.push(
      '<text x="16" y="116" font-size="12" font-weight="600" fill="var(--ct-fg, #181A1F)">Progresso até o teto máximo do INSS (' + esc(brl(d.tetoInss)) + ')</text>',
      '<rect x="' + barX + '" y="126" width="' + barW + '" height="20" rx="6" fill="var(--ct-border, #E2E5EC)"/>',
      '<rect x="' + barX + '" y="126" width="' + wTeto + '" height="20" rx="6" fill="var(--k, #0369A1)"/>'
    );

    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = parts.join('');
  }

  function drawAut(svg, d) {
    var W = 520, H = 160;
    var barX = 16, barW = W - 32;
    var maxV = Math.max(d.v20, d.v11, d.v5, 1);
    var w5 = Math.max(10, Math.round((d.v5 / maxV) * barW));
    var w11 = Math.max(10, Math.round((d.v11 / maxV) * barW));
    var w20 = Math.max(10, Math.round((d.v20 / maxV) * barW));

    var parts = [
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="14" fill="var(--ct-surface-2, #F4F5F7)"/>',
      '<text x="16" y="24" font-size="12" font-weight="600" fill="var(--ct-fg, #181A1F)">Comparativo mensal dos 3 planos de contribuição</text>',
      '<text x="16" y="48" font-size="11.5" fill="var(--ct-fg, #181A1F)">MEI / Baixa renda (5% mínimo): ' + esc(brl(d.v5)) + '</text>',
      '<rect x="' + barX + '" y="54" width="' + w5 + '" height="16" rx="5" fill="' + (d.plano === 5 ? 'var(--k2, #0F766E)' : '#94A3B8') + '"/>',
      '<text x="16" y="90" font-size="11.5" fill="var(--ct-fg, #181A1F)">Simplificado (11% mínimo): ' + esc(brl(d.v11)) + '</text>',
      '<rect x="' + barX + '" y="96" width="' + w11 + '" height="16" rx="5" fill="' + (d.plano === 11 ? 'var(--k2, #0F766E)' : '#94A3B8') + '"/>',
      '<text x="16" y="132" font-size="11.5" fill="var(--ct-fg, #181A1F)">Normal (20% sobre base): ' + esc(brl(d.v20)) + '</text>',
      '<rect x="' + barX + '" y="138" width="' + w20 + '" height="16" rx="5" fill="' + (d.plano === 20 ? 'var(--k, #0369A1)' : '#94A3B8') + '"/>'
    ];
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = parts.join('');
  }

  window.InssVisual = { drawClt: drawClt, drawAut: drawAut };
})();
