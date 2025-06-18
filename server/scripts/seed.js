const { runSeed } = require('../src/utils/seed');

console.log('🌱 Démarrage du seeder QuizMaster...\n');

runSeed()
  .then(() => {
    console.log('\n✅ Seeder exécuté avec succès!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erreur lors de l\'exécution du seeder:', error);
    process.exit(1);
  }); 