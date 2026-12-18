package com.cinemaproject.app.repository.search;

import co.elastic.clients.elasticsearch._types.query_dsl.BoolQuery;
import co.elastic.clients.elasticsearch._types.query_dsl.MatchPhrasePrefixQuery;
import co.elastic.clients.elasticsearch._types.query_dsl.MatchQuery;
import co.elastic.clients.elasticsearch._types.query_dsl.QueryStringQuery;
import com.cinemaproject.app.domain.Film;
import com.cinemaproject.app.repository.FilmRepository;
import java.util.List;
import java.util.stream.Stream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.elasticsearch.client.elc.ElasticsearchTemplate;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.query.Query;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;
import org.springframework.scheduling.annotation.Async;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * Spring Data Elasticsearch repository for the {@link Film} entity.
 */
public interface FilmSearchRepository extends ElasticsearchRepository<Film, Long>, FilmSearchRepositoryInternal {}

interface FilmSearchRepositoryInternal {
    Stream<Film> search(String query);

    Stream<Film> search(Query query);
    void reindexAll();
    List<Film> searchByTitre(String titre);
    List<Film> searchByTitreAndGenre(String titre, String genre);

    // @Async
    void index(Film entity);

    // @Async
    void deleteFromIndexById(Long id);
}

class FilmSearchRepositoryInternalImpl implements FilmSearchRepositoryInternal {

    private static final Logger LOG = LoggerFactory.getLogger(FilmSearchRepositoryInternalImpl.class);

    private static final int MAX_RESULTS = 100; // NB result from elastisearch

    private final ElasticsearchTemplate elasticsearchTemplate;
    private final FilmRepository repository;

    FilmSearchRepositoryInternalImpl(ElasticsearchTemplate elasticsearchTemplate, FilmRepository repository) {
        this.elasticsearchTemplate = elasticsearchTemplate;
        this.repository = repository;
    }

    @Override
    public Stream<Film> search(String query) {
        NativeQuery nativeQuery = new NativeQuery(QueryStringQuery.of(qs -> qs.query(query))._toQuery());
        return search(nativeQuery);
    }

    @Override
    public Stream<Film> search(Query query) {
        return elasticsearchTemplate.search(query, Film.class).map(SearchHit::getContent).stream();
    }

    @Override
    public void index(Film entity) {
        repository.findById(entity.getId()).ifPresent(elasticsearchTemplate::save);
    }

    @Override
    public void deleteFromIndexById(Long id) {
        elasticsearchTemplate.delete(String.valueOf(id), Film.class);
    }

    /**
     * Indexes all Film from DB to Elasticsearch
     * Made for debug reason
     **/
    @Override
    public void reindexAll() {
        List<Film> films = repository.findAll();
        films.forEach(film -> {
            elasticsearchTemplate.save(film);
        });
    }

    /**
     * Elastic search query, for retrieving Film by their titre
     *
     * @param titre the title of the film to retrieve.
     * @return The list of Film Object corresponding to the query
     */
    @Override
    public List<Film> searchByTitre(String titre) {
        NativeQuery query = new NativeQuery(MatchPhrasePrefixQuery.of(mpp -> mpp.field("titre").query(titre))._toQuery());
        return elasticsearchTemplate.search(query, Film.class).map(SearchHit::getContent).stream().toList();
    }

    /**
     * Recherche combinée : titre (début de phrase) ET genre (valeur exacte).
     * Chaque critère est facultatif ; sans aucun critère, tous les films sont renvoyés (dans la limite de MAX_RESULTS).
     *
     * @param titre le début du titre recherché, ou null / vide pour ne pas filtrer sur le titre.
     * @param genre le genre exact (nom de l'enum), ou null / vide pour ne pas filtrer sur le genre.
     * @return la liste des films correspondants.
     */
    @Override
    public List<Film> searchByTitreAndGenre(String titre, String genre) {
        BoolQuery.Builder bool = new BoolQuery.Builder();
        if (titre != null && !titre.isBlank()) {
            bool.must(MatchPhrasePrefixQuery.of(m -> m.field("titre").query(titre.trim()))._toQuery());
        }
        if (genre != null && !genre.isBlank()) {
            bool.filter(MatchQuery.of(m -> m.field("genre").query(genre.trim()))._toQuery());
        }
        NativeQuery query = NativeQuery.builder().withQuery(bool.build()._toQuery()).withPageable(PageRequest.of(0, MAX_RESULTS)).build();
        return elasticsearchTemplate.search(query, Film.class).map(SearchHit::getContent).stream().toList();
    }
}
