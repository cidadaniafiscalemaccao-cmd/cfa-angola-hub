export type OrgMember = {
  name: string;
  sigla: "CG" | "CCEM" | "CCTI" | "COAL" | "CRE" | "CAF";
  coordination: string;
  role: string;
  isCoordinator?: boolean;
};

export const COORDINATIONS: { sigla: OrgMember["sigla"]; name: string; hue: string }[] = [
  { sigla: "CG", name: "Coordenação Geral", hue: "hsl(210 90% 45%)" },
  { sigla: "CCEM", name: "Coordenação de Comunicação Estratégica e Marketing", hue: "hsl(280 60% 50%)" },
  { sigla: "CCTI", name: "Coordenação de Conteúdos e TI", hue: "hsl(155 65% 40%)" },
  { sigla: "COAL", name: "Coordenação de Operações, Actividades e Logística", hue: "hsl(25 85% 50%)" },
  { sigla: "CRE", name: "Coordenação de Relações Institucionais e Expansão", hue: "hsl(195 75% 42%)" },
  { sigla: "CAF", name: "Coordenação de Administração e Finanças", hue: "hsl(340 65% 48%)" },
];

export const ORG_MEMBERS: OrgMember[] = [
  { name: "Marcos Mateus", sigla: "CG", coordination: "Coordenação Geral", role: "Coordenador-Geral", isCoordinator: true },

  { name: "Elias Bráulio Bumba Zeferino", sigla: "CCEM", coordination: "Coordenação de Comunicação Estratégica e Marketing", role: "Coordenador de Comunicação Estratégica e Marketing | Porta-Voz", isCoordinator: true },
  { name: "Graciano Sacato", sigla: "CCEM", coordination: "Coordenação de Comunicação Estratégica e Marketing", role: "Assistente de Comunicação e Marketing" },

  { name: "Victor Agostinho", sigla: "CCTI", coordination: "Coordenação de Conteúdos e TI", role: "Coordenador de Conteúdos e TI", isCoordinator: true },
  { name: "Nildo Inácio Júlio Soares", sigla: "CCTI", coordination: "Coordenação de Conteúdos e TI", role: "Assistente de Pesquisa e Conteúdo Educativo" },
  { name: "Arão Sayaka Zaqueu Kahamba Kambonga", sigla: "CCTI", coordination: "Coordenação de Conteúdos e TI", role: "Assistente de Suporte Tecnológico e Operacional" },
  { name: "Gizela Boaventura Vicente", sigla: "CCTI", coordination: "Coordenação de Conteúdos e TI", role: "Assistente de Produção Audiovisual e Conteúdos" },

  { name: "Edvânio Domingos Moisés", sigla: "COAL", coordination: "Coordenação de Operações, Actividades e Logística", role: "Coordenador de Operações, Actividades e Logística", isCoordinator: true },
  { name: "Anderson Paulino", sigla: "COAL", coordination: "Coordenação de Operações, Actividades e Logística", role: "Assistente de Materiais e Recursos" },
  { name: "Francisco Fula", sigla: "COAL", coordination: "Coordenação de Operações, Actividades e Logística", role: "Assistente de Preparação Operacional" },
  { name: "Carla Quintino", sigla: "COAL", coordination: "Coordenação de Operações, Actividades e Logística", role: "Assistente de Experiência e Apoio ao Participante" },
  { name: "Hermênia", sigla: "COAL", coordination: "Coordenação de Operações, Actividades e Logística", role: "Assistente de Cenografia e Ambiente" },

  { name: "Teodoro Alberto Ndandji Feliciano", sigla: "CRE", coordination: "Coordenação de Relações Institucionais e Expansão", role: "Coordenador de Relações Institucionais e Expansão", isCoordinator: true },
  { name: "Márcia", sigla: "CRE", coordination: "Coordenação de Relações Institucionais e Expansão", role: "Assistente de Relações Institucionais e Protocolo" },

  { name: "Firmino Luís da Conceição Miguel", sigla: "CAF", coordination: "Coordenação de Administração e Finanças", role: "Coordenador de Administração e Finanças", isCoordinator: true },
];

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}