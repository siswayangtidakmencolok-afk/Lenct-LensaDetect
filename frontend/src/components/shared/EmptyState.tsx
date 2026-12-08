import React from 'react';
import { Link } from 'react-router';
import { Inbox, ArrowRight } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionText?: string;
  actionLink?: string;
  secondaryInfo?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionText = 'Start Batch Analysis',
  actionLink = '/analyze',
  secondaryInfo = 'CircuLens retains analysis results in browser memory for the current session only.',
}) => {
  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #C1C8C1',
        borderRadius: '6px',
        padding: '48px 24px',
        textAlign: 'center',
        maxWidth: '560px',
        margin: '32px auto',
        boxShadow: 'var(--shadow-subtle)',
      }}
    >
      <div
        style={{
          width: '48px',
          height: '48px',
          backgroundColor: '#ECF6EE',
          color: '#727973',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px auto',
          border: '1px solid #C1C8C1',
        }}
      >
        <Inbox size={24} />
      </div>

      <h2
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '22px',
          fontWeight: 600,
          color: '#151D19',
          marginBottom: '8px',
        }}
      >
        {title}
      </h2>

      <p
        style={{
          fontSize: '14px',
          color: '#414843',
          lineHeight: '1.5',
          maxWidth: '440px',
          margin: '0 auto 20px auto',
        }}
      >
        {description}
      </p>

      {actionLink && (
        <Link
          to={actionLink}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#123524',
            color: '#FFFFFF',
            textDecoration: 'none',
            fontSize: '13.5px',
            fontWeight: 500,
            padding: '9px 18px',
            borderRadius: '3px',
            transition: 'background-color 150ms ease',
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = '#2B4E3B')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = '#123524')}
        >
          <span>{actionText}</span>
          <ArrowRight size={14} />
        </Link>
      )}

      {secondaryInfo && (
        <p
          style={{
            fontSize: '11.5px',
            color: '#727973',
            marginTop: '20px',
            lineHeight: '1.4',
          }}
        >
          {secondaryInfo}
        </p>
      )}
    </div>
  );
};
