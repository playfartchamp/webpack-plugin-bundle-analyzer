class BundleAnalyzerPlugin {
  constructor(options = {}) {
    this.options = {
      outputFile: options.outputFile || 'bundle-report.json',
      threshold: options.threshold || 100000,
      ...options
    };
  }

  apply(compiler) {
    compiler.hooks.emit.tapAsync('BundleAnalyzerPlugin', (compilation, callback) => {
      const stats = {
        assets: [],
        totalSize: 0,
        warnings: []
      };

      for (const [filename, asset] of Object.entries(compilation.assets)) {
        const size = asset.size();
        stats.assets.push({ filename, size });
        stats.totalSize += size;

        if (size > this.options.threshold) {
          stats.warnings.push(`${filename} exceeds size threshold (${size} bytes)`);
        }
      }

      stats.assets.sort((a, b) => b.size - a.size);

      const report = JSON.stringify(stats, null, 2);

      compilation.assets[this.options.outputFile] = {
        source: () => report,
        size: () => report.length
      };

      if (stats.warnings.length > 0) {
        stats.warnings.forEach(warning => {
          compilation.warnings.push(new Error(warning));
        });
      }

      callback();
    });
  }
}

module.exports = BundleAnalyzerPlugin;
