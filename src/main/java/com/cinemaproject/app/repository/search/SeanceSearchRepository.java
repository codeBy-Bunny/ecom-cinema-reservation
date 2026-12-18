package com.cinemaproject.app.repository.search;

import co.elastic.clients.elasticsearch._types.query_dsl.QueryStringQuery;
import com.cinemaproject.app.domain.Seance;
import com.cinemaproject.app.repository.SeanceRepository;
import java.util.stream.Stream;
import org.springframework.data.elasticsearch.client.elc.ElasticsearchTemplate;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.query.Query;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;
import org.springframework.scheduling.annotation.Async;

/**
 * Spring Data Elasticsearch repository for the {@link Seance} entity.
 */
public interface SeanceSearchRepository extends ElasticsearchRepository<Seance, Long>, SeanceSearchRepositoryInternal {}

interface SeanceSearchRepositoryInternal {
    Stream<Seance> search(String query);

    Stream<Seance> search(Query query);

    @Async
    void index(Seance entity);

    @Async
    void deleteFromIndexById(Long id);
}

class SeanceSearchRepositoryInternalImpl implements SeanceSearchRepositoryInternal {

    private final ElasticsearchTemplate elasticsearchTemplate;
    private final SeanceRepository repository;

    SeanceSearchRepositoryInternalImpl(ElasticsearchTemplate elasticsearchTemplate, SeanceRepository repository) {
        this.elasticsearchTemplate = elasticsearchTemplate;
        this.repository = repository;
    }

    @Override
    public Stream<Seance> search(String query) {
        NativeQuery nativeQuery = new NativeQuery(QueryStringQuery.of(qs -> qs.query(query))._toQuery());
        return search(nativeQuery);
    }

    @Override
    public Stream<Seance> search(Query query) {
        return elasticsearchTemplate.search(query, Seance.class).map(SearchHit::getContent).stream();
    }

    @Override
    public void index(Seance entity) {
        repository.findOneWithEagerRelationships(entity.getId()).ifPresent(elasticsearchTemplate::save);
    }

    @Override
    public void deleteFromIndexById(Long id) {
        elasticsearchTemplate.delete(String.valueOf(id), Seance.class);
    }
}
