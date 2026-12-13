export default {
  project: [
    'index',
    {
      type: 'category',
      label: 'Клиент',
      items: ['apps/client/projectSetup/index', 'apps/client/architecture/index', 'apps/client/release/index', 'apps/client/testing/index'],
    },
    { type: 'category', label: 'Интеграции', items: ['integrations/batla-api/index'] },
    { type: 'category', label: 'Проект', items: ['project/workflow/index', 'apps/documentation/index'] },
  ],
};
