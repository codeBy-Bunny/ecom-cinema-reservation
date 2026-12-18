package com.cinemaproject.app.config;

import com.cinemaproject.app.service.ElasticsearchIndexService;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class ElasticsearchStartup {

    private final ElasticsearchIndexService indexService;

    public ElasticsearchStartup(ElasticsearchIndexService indexService) {
        this.indexService = indexService;
    }

    /* When we start the CinemaProject we index all Films in ElasticSearch */
    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        indexService.reindexFilms();
    }
}
