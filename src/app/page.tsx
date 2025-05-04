'use client';

import Tabs from '@/components/Tabs';
import Calculator from '@/components/Calculator';
import ShaderGenerator from '@/components/ShaderGenerator/ShaderGenerator';
import PageHeader from '@/components/PageHeader';
import PageLayout from '@/components/PageLayout';



const TABS = [
  {
    id: 'calculator',
    label: 'Calculator',
    content: <Calculator />
  },
  {
    id: 'shader',
    label: 'Shader Generator',
    content: <ShaderGenerator />
  }
] as const;

export default function Home() {
  
  return (
    <PageLayout>
      <PageHeader 
        title="Calculator & Shader Generator"
        description="Use a calculator and a shader generator to create your own shaders"
      />
      <Tabs tabs={TABS} />
    </PageLayout>
  );
}

