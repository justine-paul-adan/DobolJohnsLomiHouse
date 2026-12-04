function PageHeader({ title, description, children }) {
  return (
    <div className="page-header">
      <div>
        <h1 className="page-title">{title}</h1>
        {description && (
          <p className="page-description">{description}</p>
        )}
      </div>

      {children && <div>{children}</div>}
    </div>
  );
}

export default PageHeader;