interface ArticleSummary {
  id: string;
  title: string;
  date: string;
  description?: string;
  category?: string;
  tags?: string[];
  cover?: string;
}

interface SeoOptions {
  site: URL;
  path: string;
  title: string;
  description: string;
  image: string;
  imageWidth?: number;
  imageHeight?: number;
  portrait: string;
  publishedTime?: string;
  articleSection?: string;
  keywords?: string[];
  articles?: ArticleSummary[];
  projects?: { slug: string; title: string; caption: string }[];
}

export const personalProfiles = [
  'https://github.com/daovez',
  'https://www.linkedin.com/in/daovez/',
  'https://www.instagram.com/daovez/',
];

export function createSeoGraph(options: SeoOptions) {
  const {
    site, path, title, description, image, imageWidth = 1200, imageHeight = 630, portrait,
    publishedTime, articleSection, keywords = [], articles = [], projects = [],
  } = options;
  const url = new URL(path, site).href;
  const absolute = (path: string) => new URL(path, site).href;
  const personId = absolute('/#person');
  const websiteId = absolute('/#website');
  const pageId = `${url}#webpage`;
  const blogId = absolute('/blog/#blog');
  const isArticle = Boolean(publishedTime);
  const isProfile = path === '/';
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
        datePublished: article.date, description: article.description,
        articleSection: article.category, keywords: article.tags,
        image: article.cover ? absolute(article.cover) : undefined,
        author: { '@id': personId },
      })) } : {}),
    });
  }

  if (isArticle) {
    graph.push({
      '@type': 'BlogPosting', '@id': `${url}#article`, url,
      headline: title, description, inLanguage: 'es-ES', datePublished: publishedTime,
      image, articleSection, ...(keywords.length ? { keywords } : {}),
      author: { '@id': personId }, publisher: { '@id': personId },
      mainEntityOfPage: { '@id': pageId }, isPartOf: { '@id': blogId },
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
    if (isArticle) crumbs.push({ name: title, url });
    if (!isArticle && !path.startsWith('/blog/')) crumbs.push({ name: title, url });
    graph.push({
      '@type': 'BreadcrumbList', '@id': breadcrumbId,
      itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem', position: index + 1, name: crumb.name, item: crumb.url,
      })),
    });
  }

  const imageId = isArticle ? `${url}#image` : absolute('/#social-image');
  graph.push({ '@type': 'ImageObject', '@id': imageId, url: image, width: imageWidth, height: imageHeight });
  return { '@context': 'https://schema.org', '@graph': graph };
}
