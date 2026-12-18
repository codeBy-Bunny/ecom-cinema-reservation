package com.cinemaproject.app.repository.search;

import co.elastic.clients.elasticsearch._types.query_dsl.QueryStringQuery;
import com.cinemaproject.app.domain.Place;
import com.cinemaproject.app.repository.PlaceRepository;
import java.util.stream.Stream;
import org.springframework.data.elasticsearch.client.elc.ElasticsearchTemplate;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.query.Query;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;
import org.springframework.scheduling.annotation.Async;

/**
 * Spring Data Elasticsearch repository for the {@link Place} entity.
 */
public interface PlaceSearchRepository extends ElasticsearchRepository<Place, Long>, PlaceSearchRepositoryInternal {}

interface PlaceSearchRepositoryInternal {
    Stream<Place> search(String query);

    Stream<Place> search(Query query);

    @Async
    void index(Place entity);

    @Async
    void deleteFromIndexById(Long id);
}

class PlaceSearchRepositoryInternalImpl implements PlaceSearchRepositoryInternal {

    private final ElasticsearchTemplate elasticsearchTemplate;
    private final PlaceRepository repository;

    PlaceSearchRepositoryInternalImpl(ElasticsearchTemplate elasticsearchTemplate, PlaceRepository repository) {
        this.elasticsearchTemplate = elasticsearchTemplate;
        this.repository = repository;
    }

    @Override
    public Stream<Place> search(String query) {
        NativeQuery nativeQuery = new NativeQuery(QueryStringQuery.of(qs -> qs.query(query))._toQuery());
        return search(nativeQuery);
    }

    @Override
    public Stream<Place> search(Query query) {
        return elasticsearchTemplate.search(query, Place.class).map(SearchHit::getContent).stream();
    }

    @Override
    public void index(Place entity) {
        repository.findById(entity.getId()).ifPresent(elasticsearchTemplate::save);
    }

    @Override
    public void deleteFromIndexById(Long id) {
        elasticsearchTemplate.delete(String.valueOf(id), Place.class);
    }
}
