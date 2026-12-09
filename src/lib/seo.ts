interface ArticleSummary {
  id: string;
  title: string;
  date: string;
}

interface SeoOptions {
  site: URL;
  path: string;
  title: string;
  description: string;
  image: string;
  portrait: string;
  publishedTime?: string;
  articles?: ArticleSummary[];
  projects?: { slug: string; title: string; caption: string }[];
}

export const personalProfiles = [
  'https://github.com/daovez',
  'https://www.linkedin.com/in/daovez/',
  'https://www.youtube.com/@daovez',
];

export function createSeoGraph(options: SeoOptions) {
  const { site, path, title, description, image, portrait, publishedTime, articles = [], projects = [] } = options;
  const url = new URL(path, site).href;
  const absolute = (path: string) => new URL(path, site).href;
  const personId = absolute('/#person');
  const websiteId = absolute('/#website');
  const pageId = `${url}#webpage`;
  const blogId = absolute('/blog/#blog');
  const isArticle = Boolean(publishedTime);
  const isProfile = path === '/' || path === '/about/';
  const breadcrumbId = `${url}#breadcrumb`;
  const projectIds = projects.map(project => absolute(`/#project-${project.slug}`));
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Person', '@id': personId,
      name: 'David López Velasco', alternateName: ['David López', 'DAOVEZ'],
      url: site.href, image: portrait, sameAs: personalProfiles,
    },
    {
      '@type': 'WebSite', '@id': websiteId,
      name: 'DAOVEZ', alternateName: 'Portfolio de David López Velasco',
      url: site.href, inLanguage: 'es-ES', publisher: { '@id': personId },
    },
    {
      '@type': isProfile ? 'ProfilePage' : path === '/blog/' ? 'CollectionPage' : 'WebPage',
      '@id': pageId, url, name: title, description, inLanguage: 'es-ES',
      isPartOf: { '@id': websiteId }, author: { '@id': personId },
      ...(isProfile ? { mainEntity: { '@id': personId } } : {}),
      ...(path === '/' ? { about: projectIds.map(id => ({ '@id': id })) } : {}),
      ...(path === '/blog/' ? { mainEntity: { '@id': blogId } } : {}),
      ...(isArticle ? { mainEntity: { '@id': `${url}#article` } } : {}),
      ...(path !== '/' ? { breadcrumb: { '@id': breadcrumbId } } : {}),
    },
  ];

  if (path.startsWith('/blog/')) {
    graph.push({
      '@type': 'Blog', '@id': blogId, name: 'Blog de David López', url: absolute('/blog/'),
      inLanguage: 'es-ES', author: { '@id': personId }, isPartOf: { '@id': websiteId },
      ...(articles.length ? { blogPost: articles.map(article => ({
        '@type': 'BlogPosting', '@id': `${absolute(`/blog/${article.id}/`)}#article`,
        url: absolute(`/blog/${article.id}/`), headline: article.title,
        datePublished: article.date, author: { '@id': personId },
      })) } : {}),
    });
  }

  if (isArticle) {
    graph.push({
      '@type': 'BlogPosting', '@id': `${url}#article`, url,
      headline: title, description, inLanguage: 'es-ES', datePublished: publishedTime,
      author: { '@id': personId }, publisher: { '@id': personId },
      mainEntityOfPage: { '@id': pageId }, isPartOf: { '@id': blogId },
      // The social card is a site-wide identity image, not an article illustration.
    });
  }

  if (path === '/') {
    graph.push(...projects.map((project, index) => ({
      '@type': 'CreativeWork', '@id': projectIds[index],
      name: project.title, description: project.caption,
      author: { '@id': personId }, inLanguage: 'es-ES',
    })));
  }

  if (path !== '/') {
    const crumbs = [{ name: 'Inicio', url: site.href }];
    if (path.startsWith('/blog/')) crumbs.push({ name: 'Blog', url: absolute('/blog/') });
    if (path === '/about/') crumbs.push({ name: 'Sobre mí', url });
    if (isArticle) crumbs.push({ name: title, url });
    graph.push({
      '@type': 'BreadcrumbList', '@id': breadcrumbId,
      itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem', position: index + 1, name: crumb.name, item: crumb.url,
      })),
    });
  }

  graph.push({ '@type': 'ImageObject', '@id': absolute('/#social-image'), url: image, width: 1200, height: 630 });
  return { '@context': 'https://schema.org', '@graph': graph };
}
