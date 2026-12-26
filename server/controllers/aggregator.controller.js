const clean = (text = '') =>
  text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

exports.searchJobs = async (req, res) => {
  const { query, location } = req.body;

  if (!query) return res.status(400).json({ error: 'Query is required.' });

  const { ADZUNA_APP_ID, ADZUNA_APP_KEY } = process.env;
  if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY) {
    return res.status(500).json({ error: 'Adzuna keys are not configured.' });
  }

  const params = new URLSearchParams({
    app_id: ADZUNA_APP_ID,
    app_key: ADZUNA_APP_KEY,
    what: query,
    results_per_page: '20',
    'content-type': 'application/json',
  });
  if (location) params.set('where', location);

  try {
    const response = await fetch(
      `https://api.adzuna.com/v1/api/jobs/in/search/1?${params}`
    );
    if (!response.ok) throw new Error(`Adzuna responded with ${response.status}`);

    const data = await response.json();

    const jobs = (data.results || []).map((job) => ({
      title: clean(job.title),
      company: clean(job.company?.display_name) || 'Company not listed',
      jobUrl: job.redirect_url,
      summary: clean(job.description),
    }));

    res.json(jobs);
  } catch (error) {
    console.error('Job search error:', error);
    res.status(500).json({ error: 'Failed to fetch jobs.' });
  }
};