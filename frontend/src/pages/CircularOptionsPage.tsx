import React from 'react';
import { Link } from 'react-router';
import { useAnalysis } from '../context/AnalysisContext';
import { EmptyState } from '../components/shared/EmptyState';
import { ProvenanceBadge } from '../components/shared/ProvenanceBadge';
import { Recycle, CheckCircle2, ShoppingBag, Factory, Archive, RefreshCw, ArrowRight } from 'lucide-react';

export const CircularOptionsPage: React.FC = () => {
  const { activeAnalysis } = useAnalysis();

  if (!activeAnalysis) {
    return (
      <EmptyState
        title="No Active Circular Options"
        description="Analyze a chili batch to view deterministic circular economy handling pathways and action recommendations."
        actionText="Go to Batch Analysis"
        actionLink="/analyze"
      />
    );
  }

  const { circular_options, recommendations } = activeAnalysis;

  // Metadata for the 4 possible options returned by backend
  const optionMeta: Record<string, { title: string; desc: string; icon: React.FC<{ size: number; color?: string }>; trigger: string }> = {
    'Sell Fresh': {
      title: 'Sell Fresh (Direct Distribution)',
      desc: 'Chili exhibits acceptable ripeness and physical integrity suitable for direct retail, fresh markets, or food services.',
      icon: ShoppingBag,
      trigger: 'Triggered by presence of ripe chili samples.',
    },
    'Process': {
      title: 'Process (Culinary & Secondary Goods)',
      desc: 'Chili exhibiting cosmetic aging or minor physical damage can be repurposed into pastes, sauces, dried flakes, or purees.',
      icon: Factory,
      trigger: 'Triggered by presence of damaged or old chili samples.',
    },
    'Preserve': {
      title: 'Preserve (Controlled Shelf Extension)',
      desc: 'Chili showing signs of dehydration or aging can undergo pickling, fermentation, dehydration, or controlled preservation.',
      icon: Archive,
      trigger: 'Triggered by presence of dried or old chili samples.',
    },
    'Recover': {
      title: 'Recover (Circular Nutrient Extraction)',
      desc: 'Heavily deteriorated or damaged samples not suitable for human consumption can be directed to composting, anaerobic digestion, or animal feed.',
      icon: RefreshCw,
      trigger: 'Triggered by presence of damaged chili samples.',
    },
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--color-forest)',
              }}
            >
              Circular Economy Pathways
            </span>
            <ProvenanceBadge kind="rule" customText="Rule-based options" />
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '32px',
              color: 'var(--color-ink)',
              margin: '0 0 6px 0',
              fontWeight: 500,
            }}
          >
            Circular Handling Options
          </h1>

          <p style={{ fontSize: '14px', color: 'var(--color-muted)', margin: 0 }}>
            Deterministic operational handling options and management recommendations returned for this batch.
          </p>
        </div>

        <Link
          to="/analyze"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: 'var(--color-forest)',
            color: '#FFFFFF',
            textDecoration: 'none',
            fontSize: '13px',
            fontWeight: 600,
            padding: '8px 16px',
            borderRadius: '3px',
          }}
        >
          <span>Analyze another batch</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* Caveat & Boundary Notice */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-line)',
          borderRadius: '4px',
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '12px',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <Recycle size={18} color="var(--color-forest)" style={{ marginTop: '2px', flexShrink: 0 }} />
        <div style={{ fontSize: '12.5px', color: 'var(--color-muted)', lineHeight: '1.5' }}>
          <strong style={{ color: 'var(--color-ink)' }}>Operational Handling Contract:</strong> These circular pathways
          are generated from the presence of specific visual classification labels. They are decision-support options
          and do not execute commercial transactions, processing logistics, or recovery service partner integrations.
        </div>
      </section>

      {/* Circular Options Grid (ONLY options returned by backend) */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-line)',
          borderRadius: '6px',
          padding: '24px',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 600, color: 'var(--color-ink)', margin: 0 }}>
              Available Handling Pathways
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: '2px 0 0 0' }}>
              Handling options actively qualified by this batch's classification distribution
            </p>
          </div>
          <ProvenanceBadge kind="rule" customText="API circular_options" />
        </div>

        {circular_options.length > 0 ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '16px',
            }}
          >
            {circular_options.map((opt) => {
              const meta = optionMeta[opt] || {
                title: opt,
                desc: 'Handling option recommended for this chili condition.',
                icon: CheckCircle2,
                trigger: 'Qualified by backend classification rules.',
              };
              const Icon = meta.icon;

              return (
                <div
                  key={opt}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid var(--color-line)',
                    borderTop: '3px solid var(--color-forest)',
                    borderRadius: '4px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: 'var(--shadow-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '4px',
                        backgroundColor: '#E6F0E8',
                        color: 'var(--color-forest)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={18} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-ink)', margin: 0 }}>
                        {meta.title}
                      </h3>
                      <span
                        style={{
                          fontSize: '10.5px',
                          color: 'var(--color-forest)',
                          fontWeight: 600,
                          backgroundColor: '#E6F0E8',
                          padding: '1px 5px',
                          borderRadius: '2px',
                          display: 'inline-block',
                          marginTop: '2px',
                        }}
                      >
                        Active Pathway
                      </span>
                    </div>
                  </div>

                  <p style={{ fontSize: '13px', color: 'var(--color-muted)', lineHeight: '1.5', margin: '0 0 14px 0', flex: 1 }}>
                    {meta.desc}
                  </p>

                  <div
                    style={{
                      fontSize: '11px',
                      color: 'var(--color-sage)',
                      borderTop: '1px solid var(--color-line-light)',
                      paddingTop: '8px',
                    }}
                  >
                    {meta.trigger}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            style={{
              padding: '20px',
              backgroundColor: '#ECF6EE',
              borderRadius: '4px',
              fontSize: '13px',
              color: 'var(--color-muted)',
              textAlign: 'center',
            }}
          >
            No circular handling options qualified for this batch distribution.
          </div>
        )}
      </section>

      {/* Operational Action Recommendations (from backend recommendations array) */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-line)',
          borderRadius: '6px',
          padding: '24px',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 600, color: 'var(--color-ink)', margin: 0 }}>
              Action Recommendations
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: '2px 0 0 0' }}>
              Operational guidance derived by the backend rule engine from storage context and batch conditions
            </p>
          </div>
          <ProvenanceBadge kind="rule" customText="API recommendations" />
        </div>

        {recommendations.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  padding: '12px 16px',
                  backgroundColor: '#ECF6EE',
                  border: '1px solid var(--color-line)',
                  borderRadius: '4px',
                  fontSize: '13.5px',
                  color: 'var(--color-ink)',
                }}
              >
                <div
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-forest)',
                    color: '#FFFFFF',
                    fontSize: '11px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '1px',
                  }}
                >
                  {idx + 1}
                </div>
                <div style={{ lineHeight: '1.4' }}>{rec}</div>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              padding: '16px',
              backgroundColor: '#ECF6EE',
              borderRadius: '4px',
              fontSize: '13px',
              color: 'var(--color-muted)',
            }}
          >
            No specific operational recommendations generated.
          </div>
        )}
      </section>
    </div>
  );
};
