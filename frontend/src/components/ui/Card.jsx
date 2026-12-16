import './Card.css';

export function Card({
  children,
  title,
  subtitle,
  headerAction,
  interactive = false,
  className = '',
  ...props
}) {
  const classes = ['ui-card', interactive ? 'ui-card--interactive' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <section className={classes} {...props}>
      {(title || subtitle || headerAction) && (
        <div className="ui-card__header">
          <div>
            {title && <h2 className="ui-card__title">{title}</h2>}
            {subtitle && <p className="ui-card__subtitle">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
