import { createContext, useContext, useState, useEffect } from 'react';

const PageHeaderContext = createContext(null);

export function PageHeaderProvider({ children }) {
  const [header, setHeader] = useState({ title: '', sub: '' });
  return (
    <PageHeaderContext.Provider value={{ header, setHeader }}>
      {children}
    </PageHeaderContext.Provider>
  );
}

export function usePageHeader(title, sub) {
  const ctx = useContext(PageHeaderContext);
  useEffect(() => {
    ctx.setHeader({ title, sub });
  }, [title, sub]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function useHeaderValue() {
  return useContext(PageHeaderContext).header;
}
