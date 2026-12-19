import {meta,PageGraph} from '@/lib/seo';
import Desk from '@/components/assessment-desk';import './tools.css';export const metadata=meta('/calculator','Rooftop Solar Sizing & Savings Calculator','Explore a planning estimate for rooftop solar capacity, generation and savings in Rajasthan.');
export default function Page(){return <><PageGraph path="/calculator" name="Rooftop Solar Sizing &amp; Savings Calculator"/><Desk/></>}
