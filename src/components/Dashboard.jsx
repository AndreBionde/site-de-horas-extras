import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  PieChart as PieIcon,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CORES } from "../constants/constants";
import { DateUtils } from "../utils/dateUtils";

const NumberUtils = {
  formatarDecimal: (numero, casas = 2) => {
    if (numero === null || numero === undefined || Number.isNaN(numero)) {
      return "0.00";
    }

    return Number(numero).toFixed(casas);
  },

  formatarMediaDiaria: (totalMinutos, diasTrabalhados) => {
    if (!diasTrabalhados || !totalMinutos) {
      return "0.00h";
    }

    return `${NumberUtils.formatarDecimal(
      totalMinutos / diasTrabalhados / 60
    )}h`;
  },
};

const useScreenSize = () => {
  const [screenSize, setScreenSize] = useState(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : 1280,
    isMobile: typeof window !== "undefined" ? window.innerWidth <= 768 : false,
    isSmall: typeof window !== "undefined" ? window.innerWidth <= 480 : false,
    isExtraSmall:
      typeof window !== "undefined" ? window.innerWidth <= 360 : false,
  }));

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const handleResize = () => {
      setScreenSize({
        width: window.innerWidth,
        isMobile: window.innerWidth <= 768,
        isSmall: window.innerWidth <= 480,
        isExtraSmall: window.innerWidth <= 360,
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return screenSize;
};

export const Dashboard = ({
  dados,
  resumo,
  mes,
  ano,
  escalaAtual,
  escalaPersonalizada,
}) => {
  const [graficoAtivo, setGraficoAtivo] = useState("linha");
  const { isMobile, isSmall, isExtraSmall } = useScreenSize();

  const dadosGraficos = useMemo(
    () =>
      DateUtils.gerarDadosGraficos(
        dados,
        mes,
        ano,
        escalaAtual,
        escalaPersonalizada
      ),
    [dados, mes, ano, escalaAtual, escalaPersonalizada]
  );

  const dadosPizza = useMemo(
    () =>
      [
        {
          name: "Horas Extras",
          value: Math.max(0, (resumo?.totalExtras || 0) / 60),
          fill: CORES.success,
        },
        {
          name: "Horas em Debito",
          value: Math.max(0, Math.abs(resumo?.totalDebito || 0) / 60),
          fill: CORES.danger,
        },
        {
          name: "Horas Normais",
          value: Math.max(
            0,
            ((resumo?.horasTrabalhadasTotal || 0) -
              Math.max(0, resumo?.totalExtras || 0)) /
              60
          ),
          fill: CORES.neutral,
        },
      ].filter((item) => item.value > 0),
    [resumo]
  );

  const alturaGrafico = isExtraSmall
    ? 220
    : isSmall
    ? 250
    : isMobile
    ? 300
    : 360;

  const tooltipConfig = {
    contentStyle: {
      backgroundColor: "var(--bg-card)",
      border: "1px solid var(--border-color)",
      borderRadius: "14px",
      color: "var(--text-primary)",
      fontSize: isSmall ? "12px" : "14px",
      padding: isSmall ? "10px" : "12px",
      backdropFilter: "var(--backdrop-blur-light)",
      boxShadow: "0 20px 40px rgba(3, 12, 19, 0.18)",
    },
    formatter: (value, name) => [
      typeof value === "number" ? `${value.toFixed(2)}h` : value,
      name,
    ],
  };

  const xAxisConfig = {
    stroke: "var(--text-secondary)",
    tick: {
      fontSize: isExtraSmall ? 8 : isSmall ? 9 : 10,
      fill: "var(--text-secondary)",
    },
    tickFormatter: (value) =>
      typeof value === "string" && value.includes("/")
        ? isSmall
          ? value.split("/")[0]
          : value
        : value,
    interval: isExtraSmall ? 2 : isSmall ? 1 : "preserveStartEnd",
    minTickGap: isSmall ? 14 : 20,
    angle: isSmall ? -45 : 0,
    textAnchor: isSmall ? "end" : "middle",
    height: isSmall ? 60 : 40,
  };

  const yAxisConfig = {
    stroke: "var(--text-secondary)",
    tick: {
      fontSize: isExtraSmall ? 8 : isSmall ? 9 : 10,
      fill: "var(--text-secondary)",
    },
    width: isSmall ? 32 : 42,
  };

  const margemBase = {
    top: 20,
    right: isSmall ? 10 : 20,
    left: isSmall ? 6 : 10,
    bottom: isSmall ? 50 : 20,
  };

  const renderGrafico = () => {
    switch (graficoAtivo) {
      case "linha":
        return (
          <LineChart data={dadosGraficos} margin={margemBase}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="data" {...xAxisConfig} />
            <YAxis {...yAxisConfig} />
            <Tooltip {...tooltipConfig} />
            {!isSmall && <Legend />}
            <Line
              type="monotone"
              dataKey="horasTrabalhadas"
              stroke={CORES.primary}
              strokeWidth={isSmall ? 2 : 3}
              name="Horas Trabalhadas"
              dot={{ fill: CORES.primary, r: isSmall ? 2 : 3 }}
            />
            <Line
              type="monotone"
              dataKey="meta"
              stroke={CORES.warning}
              strokeDasharray="5 5"
              strokeWidth={isSmall ? 1.5 : 2}
              name="Meta"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="horasExtras"
              stroke={CORES.success}
              strokeWidth={isSmall ? 1.5 : 2}
              name="Horas Extras"
              dot={{ fill: CORES.success, r: isSmall ? 2 : 3 }}
            />
          </LineChart>
        );

      case "area":
        return (
          <AreaChart data={dadosGraficos} margin={margemBase}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="data" {...xAxisConfig} />
            <YAxis {...yAxisConfig} />
            <Tooltip {...tooltipConfig} />
            {!isSmall && <Legend />}
            <Area
              type="monotone"
              dataKey="horasTrabalhadas"
              stroke={CORES.primary}
              fill={`${CORES.primary}33`}
              strokeWidth={2}
              name="Horas Trabalhadas"
            />
            <Area
              type="monotone"
              dataKey="horasExtras"
              stroke={CORES.success}
              fill={`${CORES.success}33`}
              strokeWidth={2}
              name="Horas Extras"
            />
          </AreaChart>
        );

      case "barra":
        return (
          <BarChart data={dadosGraficos} margin={margemBase}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="data" {...xAxisConfig} />
            <YAxis {...yAxisConfig} />
            <Tooltip {...tooltipConfig} />
            {!isSmall && <Legend />}
            <Bar
              dataKey="horasTrabalhadas"
              fill={CORES.primary}
              name="Horas Trabalhadas"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="horasExtras"
              fill={CORES.success}
              name="Horas Extras"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="horasDebito"
              fill={CORES.danger}
              name="Horas em Debito"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        );

      case "pizza":
        if (dadosPizza.length === 0) {
          return (
            <div className="empty-state">
              <PieIcon size={48} className="empty-state-icon" />
              <h3>Sem dados suficientes</h3>
              <p>Preencha jornadas para liberar a distribuicao por tipo de hora.</p>
            </div>
          );
        }

        return (
          <PieChart>
            <Pie
              data={dadosPizza}
              cx="50%"
              cy="50%"
              outerRadius={isExtraSmall ? 48 : isSmall ? 58 : isMobile ? 72 : 86}
              innerRadius={isExtraSmall ? 18 : isSmall ? 24 : isMobile ? 28 : 34}
              dataKey="value"
              labelLine={false}
              label={({ name, percent }) =>
                isSmall
                  ? `${(percent * 100).toFixed(0)}%`
                  : `${name}: ${(percent * 100).toFixed(0)}%`
              }
            >
              {dadosPizza.map((item, indice) => (
                <Cell key={`pizza-${indice}`} fill={item.fill} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={tooltipConfig.contentStyle}
              formatter={(value) => [`${Number(value).toFixed(1)}h`, ""]}
            />
            {!isSmall && (
              <Legend
                verticalAlign="bottom"
                height={36}
                iconSize={12}
                wrapperStyle={{
                  fontSize: "12px",
                  paddingTop: "10px",
                  color: "var(--text-primary)",
                }}
              />
            )}
          </PieChart>
        );

      default:
        return null;
    }
  };

  const insights = useMemo(() => {
    const itens = [];

    if (resumo?.percentualCumprido >= 100) {
      itens.push({
        key: "meta-ok",
        className: "insight insight-positive",
        text: `Meta atingida com ${NumberUtils.formatarDecimal(
          resumo.percentualCumprido,
          1
        )}% do previsto.`,
      });
    } else {
      itens.push({
        key: "meta-alerta",
        className: "insight insight-warning",
        text: `${NumberUtils.formatarDecimal(
          resumo?.percentualCumprido || 0,
          1
        )}% da meta concluida ate agora.`,
      });
    }

    itens.push({
      key: "media",
      className: "insight insight-neutral",
      text: `Media diaria: ${NumberUtils.formatarMediaDiaria(
        resumo?.horasTrabalhadasTotal || 0,
        resumo?.diasTrabalhados || 0
      )}.`,
    });

    if ((resumo?.saldoFinal || 0) > 0) {
      itens.push({
        key: "saldo-positivo",
        className: "insight insight-positive",
        text: `Saldo positivo de ${DateUtils.formatarMinutos(
          resumo.saldoFinal
        )}.`,
      });
    } else if ((resumo?.saldoFinal || 0) < 0) {
      itens.push({
        key: "saldo-negativo",
        className: "insight insight-negative",
        text: `Saldo em debito de ${DateUtils.formatarMinutos(
          Math.abs(resumo.saldoFinal)
        )}.`,
      });
    }

    if (resumo?.pendenciasDeRegistro > 0) {
      itens.push({
        key: "pendencias",
        className: "insight insight-neutral",
        text: `${resumo.pendenciasDeRegistro} registro(s) ainda sem jornada completa.`,
      });
    }

    return itens;
  }, [resumo]);

  const tiposGrafico = [
    { id: "linha", label: "Linha", icon: <Activity size={isSmall ? 14 : 16} /> },
    { id: "area", label: "Area", icon: <TrendingUp size={isSmall ? 14 : 16} /> },
    { id: "barra", label: "Barras", icon: <BarChart3 size={isSmall ? 14 : 16} /> },
    { id: "pizza", label: "Pizza", icon: <PieIcon size={isSmall ? 14 : 16} /> },
  ];

  return (
    <div className="dashboard-card">
      <div className="dashboard-header">
        <span className="section-kicker">Analise Visual</span>
        <h2 style={{ fontSize: isSmall ? "1.25rem" : "1.85rem" }}>
          Tendencia das horas no periodo
        </h2>
        <p className="dashboard-subtitle">
          Compare meta, extras e debitos sem perder a leitura do dia a dia.
        </p>

        <div
          className="dashboard-controls"
          style={{
            flexDirection: isSmall ? "column" : "row",
            gap: isSmall ? "0.5rem" : "1rem",
            marginBottom: isSmall ? "1.5rem" : "2rem",
          }}
        >
          {isExtraSmall ? (
            <div className="dashboard-controls-mobile">
              {tiposGrafico.map((grafico) => (
                <button
                  key={grafico.id}
                  onClick={() => setGraficoAtivo(grafico.id)}
                  className={`chart-type-button ${
                    graficoAtivo === grafico.id ? "active" : ""
                  }`}
                  style={{
                    flexShrink: 0,
                    minWidth: "84px",
                    padding: "0.5rem 0.75rem",
                    fontSize: "0.72rem",
                  }}
                >
                  {grafico.icon}
                  {grafico.label}
                </button>
              ))}
            </div>
          ) : (
            tiposGrafico.map((grafico) => (
              <button
                key={grafico.id}
                onClick={() => setGraficoAtivo(grafico.id)}
                className={`chart-type-button ${
                  graficoAtivo === grafico.id ? "active" : ""
                }`}
                style={{
                  flex: isSmall ? 1 : "none",
                  padding: isSmall ? "0.75rem 1rem" : "1rem 1.75rem",
                  fontSize: isSmall ? "0.82rem" : "0.95rem",
                  minHeight: isSmall ? "42px" : "52px",
                }}
              >
                {grafico.icon}
                {grafico.label}
              </button>
            ))
          )}
        </div>
      </div>

      <div
        className="chart-area"
        style={{
          height: `${alturaGrafico}px`,
          marginBottom: isSmall ? "1rem" : "2rem",
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          {renderGrafico()}
        </ResponsiveContainer>
      </div>

      {graficoAtivo === "pizza" && isSmall && dadosPizza.length > 0 && (
        <div className="pie-legend-mobile">
          {dadosPizza.map((item, indice) => (
            <div key={`legend-${indice}`} className="pie-legend-item">
              <div
                className="pie-legend-color"
                style={{ backgroundColor: item.fill }}
              />
              {item.name}
            </div>
          ))}
        </div>
      )}

      <div
        className="insights-section"
        style={{
          padding: isSmall ? "1rem" : "2rem",
          marginTop: isSmall ? "1rem" : "2.5rem",
        }}
      >
        <h3
          className="insights-title"
          style={{
            fontSize: isSmall ? "1rem" : "1.25rem",
            marginBottom: isSmall ? "1rem" : "1.5rem",
          }}
        >
          Insights Rapidos
        </h3>
        <div
          className="insights-list"
          style={{
            fontSize: isSmall ? "0.84rem" : "1rem",
            gap: isSmall ? "0.5rem" : "0.75rem",
            lineHeight: isSmall ? "1.4" : "1.6",
          }}
        >
          {insights.map((insight) => (
            <div key={insight.key} className={insight.className}>
              {insight.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
