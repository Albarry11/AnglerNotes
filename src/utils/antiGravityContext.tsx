import React, {createContext, useContext, useState} from 'react';

type AntiGravityContextType = {
  isAntiGravityEnabled: boolean;
  setAntiGravityEnabled: (enabled: boolean) => void;
};

const AntiGravityContext = createContext<AntiGravityContextType>({
  isAntiGravityEnabled: false,
  setAntiGravityEnabled: () => {},
});

export const AntiGravityProvider: React.FC<{children: React.ReactNode}> = ({
  children,
}) => {
  const [isAntiGravityEnabled, setAntiGravityEnabled] = useState(false);

  return (
    <AntiGravityContext.Provider
      value={{isAntiGravityEnabled, setAntiGravityEnabled}}>
      {children}
    </AntiGravityContext.Provider>
  );
};

export const useAntiGravityContext = () => useContext(AntiGravityContext);
