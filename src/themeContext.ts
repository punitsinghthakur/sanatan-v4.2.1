import {createContext, useContext} from 'react';

// चैनल का नाम और थीम। थीम न हो तो सनातन वाला मूल रूप।
export type ThemeName = 'sanatan' | 'horror';
export const ChannelCtx = createContext<{name?: string; handle?: string; theme?: ThemeName}>({});
export const useIsHorror = () => useContext(ChannelCtx).theme === 'horror';

export const HORROR_KEYWORDS = ['भूत', 'चुड़ैल', 'आत्मा', 'श्मशान', 'ख़ून', 'मौत', 'परछाईं', 'साया', 'चीख', 'डर', 'हवेली', 'अँधेरा', 'अँधेरे'];
