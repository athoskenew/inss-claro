(function () {
  'use strict';

  var SM = 1518.00;
  var TETO = 8157.41;
  var FAIXAS = [
    { lim: 1518.00, aliq: 0.075 },
    { lim: 2793.88, aliq: 0.09 },
    { lim: 4190.83, aliq: 0.12 },
    { lim: 8157.41, aliq: 0.14 }
  ];
  var TETO_INSS = 951.63;

  function $(id) { return document.getElementById(id); }

  function num(el, fallback) {
    if (!el) return fallback || 0;
    var s = String(el.value == null ? '' : el.value).trim();
    if (!s) return fallback || 0;
    s = s.replace(/[R$\s%]/g, '');
    if (s.indexOf(',') !== -1) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');
    }
    var n = parseFloat(s);
    return isFinite(n) ? n : (fallback || 0);
  }

  function brl(v) {
    return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function dec(v, d) {
    return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  var mode = 'clt';
  var lastText = '';

  function setMode(next) {
    mode = next === 'aut' ? 'aut' : 'clt';
    var pC = $('panel-clt');
    var pA = $('panel-aut');
    if (pC) pC.hidden = mode !== 'clt';
    if (pA) pA.hidden = mode !== 'aut';
    calc();
  }

  function calcClt() {
    var sal = Math.max(0, num($('c-sal'), 4500));
    var prev = 0;
    var faixasVal = [0, 0, 0, 0];
    var total = 0;
    var faixaNominal = 7.5;

    for (var i = 0; i < FAIXAS.length; i++) {
      var f = FAIXAS[i];
      if (sal > prev) {
        var parcela = Math.min(sal, f.lim) - prev;
        var contrib = parcela * f.aliq;
        faixasVal[i] = contrib;
        total += contrib;
        faixaNominal = f.aliq * 100;
      }
      prev = f.lim;
    }

    var aliqEfetiva = sal > 0 ? (total / sal) * 100 : 0;
    var baseIrrf = Math.max(0, sal - total);
    var noTeto = sal >= TETO;

    $('res-kicker').textContent = noTeto ? 'Desconto mensal de INSS (no teto)' : 'Desconto mensal de INSS (CLT)';
    $('res-hero').textContent = brl(total);
    $('res-sub').textContent = noTeto
      ? 'Salário acima do teto (' + brl(TETO) + '): a contribuição fica limitada ao máximo de ' + brl(TETO_INSS) + '/mês.'
      : 'Alíquota efetiva real de ' + dec(aliqEfetiva, 2) + '% sobre o salário bruto (faixa máxima atingida: ' + dec(faixaNominal, 1) + '%).';

    $('m1-k').textContent = 'Alíquota efetiva real';
    $('m1-v').textContent = dec(aliqEfetiva, 2) + '%';
    $('m1-s').textContent = 'Faixa nominal: ' + dec(faixaNominal, 1) + '%';

    $('m2-k').textContent = 'Salário após INSS';
    $('m2-v').textContent = brl(baseIrrf);
    $('m2-s').textContent = 'Base para cálculo do IRRF';

    $('m3-k').textContent = 'Total em 12 meses';
    $('m3-v').textContent = brl(total * 12);
    $('m3-s').textContent = 'Sem contar o 13º salário';

    $('m4-k').textContent = 'Teto do INSS vigente';
    $('m4-v').textContent = brl(TETO);
    $('m4-s').textContent = 'Contribuição máxima: ' + brl(TETO_INSS);

    $('res-note').textContent = 'Tabela progressiva do INSS (piso R$ 1.518,00 e teto R$ 8.157,41). Cada alíquota (7,5%, 9%, 12% e 14%) incide apenas sobre a parcela do salário dentro daquela faixa.';

    var svg = $('fig');
    if (svg && window.InssVisual) {
      window.InssVisual.drawClt(svg, { faixas: faixasVal, total: total, tetoInss: TETO_INSS });
    }

    lastText = [
      'INSS Claro — Cálculo Progressivo CLT',
      'Salário bruto: ' + brl(sal),
      'INSS mensal: ' + brl(total) + ' (alíquota efetiva ' + dec(aliqEfetiva, 2) + '%)',
      'Faixas: 7,5% ' + brl(faixasVal[0]) + ' | 9% ' + brl(faixasVal[1]) + ' | 12% ' + brl(faixasVal[2]) + ' | 14% ' + brl(faixasVal[3]),
      'Salário após INSS (base IRRF): ' + brl(baseIrrf)
    ].join('\n');
  }

  function calcAut() {
    var baseRaw = Math.max(0, num($('a-base'), 3000));
    var plano = Math.round(num($('a-plano'), 20));
    var baseClamped = Math.min(TETO, Math.max(SM, baseRaw));

    var v5 = SM * 0.05;
    var v11 = SM * 0.11;
    var v20 = baseClamped * 0.20;

    var valor = plano === 5 ? v5 : (plano === 11 ? v11 : v20);
    var cod = plano === 5 ? 'DAS MEI / Cód. 1929' : (plano === 11 ? 'Cód. 1163 (Simplificado)' : 'Cód. 1007 (Normal)');
    var baseUsada = plano === 20 ? baseClamped : SM;
    var benef = plano === 20 ? 'Média das contribuições (até o teto)' : '1 salário mínimo (' + brl(SM) + ')';

    $('res-kicker').textContent = 'Guia mensal do INSS (' + plano + '%)';
    $('res-hero').textContent = brl(valor);
    $('res-sub').textContent = plano === 20
      ? 'Base considerada: ' + brl(baseUsada) + ' (entre o mínimo e o teto). Dá direito a aposentadoria por idade e regras de tempo de contribuição.'
      : 'Nos planos de ' + plano + '%, a alíquota incide sempre sobre 1 salário mínimo (' + brl(SM) + ') e garante aposentadoria por idade.';

    $('m1-k').textContent = 'Base de contribuição';
    $('m1-v').textContent = brl(baseUsada);
    $('m1-s').textContent = plano === 20 ? 'Limitada entre piso e teto' : 'Fixa em 1 salário mínimo';

    $('m2-k').textContent = 'Código de referência';
    $('m2-v').textContent = cod;
    $('m2-s').textContent = 'GPS / Carnê ou DAS MEI';

    $('m3-k').textContent = 'Custo anual (12 guias)';
    $('m3-v').textContent = brl(valor * 12);
    $('m3-s').textContent = 'Vencimento padrão: dia 15 (GPS)';

    $('m4-k').textContent = 'Benefício de referência';
    $('m4-v').textContent = plano === 20 ? 'Acima do mínimo' : '1 salário mínimo';
    $('m4-s').textContent = benef;

    $('res-note').textContent = 'Contribuintes individuais que pagam 11% (cód. 1163) ou MEI (5%) podem complementar posteriormente a diferença até 20% caso precisem contar o período para regras de tempo de contribuição.';

    var svg = $('fig');
    if (svg && window.InssVisual) {
      window.InssVisual.drawAut(svg, { plano: plano, v5: v5, v11: v11, v20: v20 });
    }

    lastText = [
      'INSS Claro — Autônomo / Facultativo / MEI',
      'Plano: ' + plano + '% (' + cod + ') | Base: ' + brl(baseUsada),
      'Guia mensal: ' + brl(valor) + ' | Custo anual (12x): ' + brl(valor * 12)
    ].join('\n');
  }

  function calc() {
    if (mode === 'aut') calcAut();
    else calcClt();
  }

  function init() {
    var seg = $('modo-seg');
    if (seg) {
      seg.addEventListener('change', function () { setMode(seg.value); });
      seg.addEventListener('input', function () { setMode(seg.value); });
    }
    ['c-sal', 'a-base', 'a-plano'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', calc);
      el.addEventListener('change', calc);
    });

    var btnCopy = $('btn-copiar');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        if (!lastText) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lastText).then(function () {
            var old = btnCopy.textContent;
            btnCopy.textContent = 'Resumo copiado';
            setTimeout(function () { btnCopy.textContent = old; }, 1800);
          });
        }
      });
    }

    var btnReset = $('btn-limpar');
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        if (mode === 'clt') {
          $('c-sal').value = '4500';
        } else {
          $('a-base').value = '3000';
          $('a-plano').value = '20';
        }
        calc();
      });
    }

    if (location.hash === '#autonomo' && seg) {
      seg.value = 'aut';
      setMode('aut');
    } else {
      calc();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
