package com.cinemaproject.app.repository.search;

import co.elastic.clients.elasticsearch._types.query_dsl.QueryStringQuery;
import com.cinemaproject.app.domain.Media;
import com.cinemaproject.app.repository.MediaRepository;
import java.util.stream.Stream;
import org.springframework.data.elasticsearch.client.elc.ElasticsearchTemplate;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.query.Query;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;
import org.springframework.scheduling.annotation.Async;

/**
 * Spring Data Elasticsearch repository for the {@link Media} entity.
 */
public interface MediaSearchRepository extends ElasticsearchRepository<Media, Long>, MediaSearchRepositoryInternal {}

interface MediaSearchRepositoryInternal {
    Stream<Media> search(String query);

    Stream<Media> search(Query query);

    @Async
    void index(Media entity);

    @Async
    void deleteFromIndexById(Long id);
}

class MediaSearchRepositoryInternalImpl implements MediaSearchRepositoryInternal {

    private final ElasticsearchTemplate elasticsearchTemplate;
    private final MediaRepository repository;

    MediaSearchRepositoryInternalImpl(ElasticsearchTemplate elasticsearchTemplate, MediaRepository repository) {
        this.elasticsearchTemplate = elasticsearchTemplate;
        this.repository = repository;
    }

    @Override
    public Stream<Media> search(String query) {
        NativeQuery nativeQuery = new NativeQuery(QueryStringQuery.of(qs -> qs.query(query))._toQuery());
        return search(nativeQuery);
    }

    @Override
    public Stream<Media> search(Query query) {
        return elasticsearchTemplate.search(query, Media.class).map(SearchHit::getContent).stream();
    }

    @Override
    public void index(Media entity) {
        repository.findOneWithEagerRelationships(entity.getId()).ifPresent(elasticsearchTemplate::save);
    }

    @Override
    public void deleteFromIndexById(Long id) {
        elasticsearchTemplate.delete(String.valueOf(id), Media.class);
    }
}
