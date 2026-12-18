package com.cinemaproject.app.repository.search;

import co.elastic.clients.elasticsearch._types.query_dsl.QueryStringQuery;
import com.cinemaproject.app.domain.Reservation;
import com.cinemaproject.app.repository.ReservationRepository;
import java.util.stream.Stream;
import org.springframework.data.elasticsearch.client.elc.ElasticsearchTemplate;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.query.Query;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;
import org.springframework.scheduling.annotation.Async;

/**
 * Spring Data Elasticsearch repository for the {@link Reservation} entity.
 */
public interface ReservationSearchRepository extends ElasticsearchRepository<Reservation, Long>, ReservationSearchRepositoryInternal {}

interface ReservationSearchRepositoryInternal {
    Stream<Reservation> search(String query);

    Stream<Reservation> search(Query query);

    @Async
    void index(Reservation entity);

    @Async
    void deleteFromIndexById(Long id);
}

class ReservationSearchRepositoryInternalImpl implements ReservationSearchRepositoryInternal {

    private final ElasticsearchTemplate elasticsearchTemplate;
    private final ReservationRepository repository;

    ReservationSearchRepositoryInternalImpl(ElasticsearchTemplate elasticsearchTemplate, ReservationRepository repository) {
        this.elasticsearchTemplate = elasticsearchTemplate;
        this.repository = repository;
    }

    @Override
    public Stream<Reservation> search(String query) {
        NativeQuery nativeQuery = new NativeQuery(QueryStringQuery.of(qs -> qs.query(query))._toQuery());
        return search(nativeQuery);
    }

    @Override
    public Stream<Reservation> search(Query query) {
        return elasticsearchTemplate.search(query, Reservation.class).map(SearchHit::getContent).stream();
    }

    @Override
    public void index(Reservation entity) {
        repository.findOneWithEagerRelationships(entity.getId()).ifPresent(elasticsearchTemplate::save);
    }

    @Override
    public void deleteFromIndexById(Long id) {
        elasticsearchTemplate.delete(String.valueOf(id), Reservation.class);
    }
}
