export const projects = [
  { slug: 'automatizador-emails', title: 'Automatizador de emails', caption: 'Envíos programados y gestión de contactos con Python.' },
  { slug: 'portfolio-daovez', title: 'Portfolio DAOVEZ', caption: 'Mi espacio de proyectos, desarrollo y aprendizaje.' },
  { slug: 'daovez-studio', title: 'DAOVEZ Studio', caption: 'Diseño y desarrollo web para negocios.', href: 'https://daovezstudio.com' },
  ...Array.from({ length: 7 }, (_, index) => ({
    slug: `proyecto-${index + 4}`,
    title: `Proyecto ${String(index + 4).padStart(2, '0')}`,
    caption: 'Próximamente. Información pendiente.',
    placeholder: true,
  })),
];
