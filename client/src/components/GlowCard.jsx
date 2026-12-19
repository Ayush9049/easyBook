import BorderGlow from './BorderGlow.jsx';

export default function GlowCard({
  children,
  className = '',
  bodyClassName = '',
  style,
  bodyStyle,
  animated = false,
  ...glowProps
}) {
  return (
    <BorderGlow
      className={className}
      style={style}
      animated={animated}
      edgeSensitivity={30}
      glowColor="217 91 65"
      backgroundColor="#0e1627"
      borderRadius={16}
      glowRadius={32}
      glowIntensity={1.0}
      coneSpread={25}
      colors={['#3b82f6', '#60a5fa', '#2563eb']}
      {...glowProps}
    >
      <div className={`glow-card-body ${bodyClassName}`.trim()} style={bodyStyle}>
        {children}
      </div>
    </BorderGlow>
  );
}
